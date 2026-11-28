import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase, isDemoMode } from './supabase'
import { DEMO_GENERATION_DELAY_MS, demoStorefrontDraft } from './demoFixtures'
import type { Business, StorefrontDraft } from '../types'

/** Slug of the pilot location new stalls belong to. */
const PILOT_SLUG = 'feira-da-aurora'
const PHOTO_BUCKET = 'photos'
const MAX_PHOTOS = 3
const MAX_PHOTO_BYTES = 8 * 1024 * 1024
/** Whisper + LLM usually answer in a few seconds; past this, give up (and use the fixture in demo mode). */
const GENERATE_TIMEOUT_MS = 30_000

const GENERIC_GENERATE_ERROR = 'Não conseguimos montar sua vitrine agora. Tente de novo.'

/** Reads the friendly pt-BR message the Edge Function puts in { error }. */
async function functionErrorMessage(error: unknown): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = (await error.context.json()) as { error?: unknown }
      if (typeof body.error === 'string') return body.error
    } catch {
      // Body was not JSON; fall through to the generic message.
    }
  }
  return GENERIC_GENERATE_ERROR
}

function fileExtension(blob: Blob, fallback: string): string {
  const subtype = blob.type.split('/')[1]?.split(';')[0]
  if (!subtype) return fallback
  if (subtype === 'jpeg') return 'jpg'
  if (subtype === 'mpeg') return 'mp3'
  return subtype.replace(/[^a-z0-9]/gi, '') || fallback
}

/**
 * Turns a voice recording into an editable storefront draft via the
 * generate-storefront Edge Function.
 *
 * Demo mode falls back to Cida's fixture ONLY when the function cannot be
 * reached (offline, timeout, relay error). An answer from the function itself
 * (e.g. "could not understand the audio") is shown to the user instead:
 * silently swapping it for the fixture made a second recording look like the first.
 * `onFallback` lets the UI tell the user the fixture was used.
 */
export async function generateStorefront(
  audio: Blob,
  businessHint?: string,
  onFallback?: () => void,
): Promise<StorefrontDraft> {
  const form = new FormData()
  form.append('audio', audio, `vitrine.${fileExtension(audio, 'webm')}`)
  if (businessHint) form.append('business_hint', businessHint)

  let data: { draft: StorefrontDraft } | null = null
  let error: unknown = null
  try {
    const res = await supabase.functions.invoke<{ draft: StorefrontDraft }>('generate-storefront', {
      body: form,
      timeout: GENERATE_TIMEOUT_MS,
    })
    data = res.data
    error = res.error
  } catch (err) {
    error = err
  }

  // The function answered with an error: show its pt-BR message, never the fixture.
  if (error instanceof FunctionsHttpError) throw new Error(await functionErrorMessage(error))

  if (!error && data?.draft) return data.draft

  // Network / timeout / relay failure: the only case where the demo fixture kicks in.
  if (isDemoMode) {
    console.warn('[circula] generate-storefront unreachable, using demo fixture', error)
    await new Promise((resolve) => setTimeout(resolve, DEMO_GENERATION_DELAY_MS))
    onFallback?.()
    return demoStorefrontDraft()
  }
  throw new Error(GENERIC_GENERATE_ERROR)
}

/** Uploads up to 3 photos to photos/<user_id>/... and returns their public URLs. */
async function uploadPhotos(userId: string, photos: File[]): Promise<string[]> {
  const files = photos.slice(0, MAX_PHOTOS)
  for (const file of files) {
    if (!file.type.startsWith('image/')) throw new Error('Envie só fotos (JPG ou PNG).')
    if (file.size > MAX_PHOTO_BYTES) throw new Error('Cada foto pode ter no máximo 8 MB.')
  }

  return Promise.all(
    files.map(async (file) => {
      const path = `${userId}/${crypto.randomUUID()}.${fileExtension(file, 'jpg')}`
      const { error } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(path, file, { contentType: file.type, upsert: false })
      if (error) {
        console.error('[circula] photo upload failed', error)
        throw new Error('Não conseguimos enviar as fotos. Tente de novo.')
      }
      return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl
    }),
  )
}

function normalizeBusiness(row: Record<string, unknown>): Business {
  const b = row as unknown as Business
  return {
    ...b,
    services: (b.services ?? []).map((s) => ({ name: s.name, price: s.price === null ? null : Number(s.price) })),
  }
}

/**
 * Uploads photos and saves the storefront for the signed-in owner.
 * - Owner already has a stall: UPDATE it, so the seal and its history are kept.
 *   New photos replace the old ones; with no new photos, the old ones stay.
 * - Otherwise: INSERT a new stall (seal starts as 'pending').
 * Consent fills lgpd_consent_at. Unchecking it here never removes an existing
 * consent: withdrawing the seal is a separate, explicit action.
 * Throws an Error with a pt-BR message on failure.
 */
export async function saveStorefront(draft: StorefrontDraft, photos: File[], consent: boolean): Promise<Business> {
  const { data: sessionData } = await supabase.auth.getSession()
  const userId = sessionData.session?.user.id
  if (!userId) throw new Error('Entre na sua conta para salvar a vitrine.')

  const name = draft.name?.trim()
  if (!name) throw new Error('Diga o nome da sua barraca antes de publicar.')
  if (!draft.category) throw new Error('Escolha o tipo da sua barraca antes de publicar.')
  const description = draft.description?.trim().slice(0, 280) || null

  const { data: existing, error: findError } = await supabase
    .from('businesses')
    .select('id, photos, lgpd_consent_at')
    .eq('owner_id', userId)
    .order('created_at')
    .limit(1)
    .maybeSingle()
  if (findError) {
    console.error('[circula] find business failed', findError)
    throw new Error('Não conseguimos salvar sua vitrine. Tente de novo.')
  }

  const photoUrls = photos.length > 0 ? await uploadPhotos(userId, photos) : null

  const fields = {
    name,
    category: draft.category,
    description,
    services: draft.services
      .filter((s) => s.name.trim())
      .map((s) => ({ name: s.name.trim(), price: s.price })),
    opening_hours: draft.opening_hours?.trim() || null,
    whatsapp: draft.whatsapp?.replace(/\D/g, '') || null,
  }

  let result
  if (existing) {
    const update: Record<string, unknown> = { ...fields }
    if (photoUrls) update.photos = photoUrls
    // Only touch lgpd_consent_at when it is still empty: any UPDATE of that column
    // re-runs refresh_seal_status(), which would drop a seed stall's seal (it has no endorsements).
    if (consent && !existing.lgpd_consent_at) update.lgpd_consent_at = new Date().toISOString()

    result = await supabase.from('businesses').update(update).eq('id', existing.id).select('*').single()
  } else {
    const { data: hood, error: hoodError } = await supabase
      .from('neighborhoods')
      .select('id, lat, lng')
      .eq('slug', PILOT_SLUG)
      .single()
    if (hoodError || !hood) {
      console.error('[circula] pilot location not found', hoodError)
      throw new Error('Não conseguimos salvar sua vitrine. Tente de novo.')
    }

    result = await supabase
      .from('businesses')
      .insert({
        ...fields,
        owner_id: userId,
        neighborhood_id: hood.id,
        photos: photoUrls ?? [],
        // Pin new stalls at the fair's center until the owner adjusts it.
        lat: hood.lat,
        lng: hood.lng,
        lgpd_consent_at: consent ? new Date().toISOString() : null,
      })
      .select('*')
      .single()
  }

  if (result.error || !result.data) {
    console.error('[circula] save business failed', result.error)
    throw new Error('Não conseguimos salvar sua vitrine. Tente de novo.')
  }
  return normalizeBusiness(result.data)
}
