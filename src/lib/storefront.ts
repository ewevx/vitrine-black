import type { Business, StorefrontDraft } from '../types'

// TODO(sprint 5): call the generate-storefront Edge Function; fall back to demoFixtures in demo mode.
const FIXED_DRAFT: StorefrontDraft = {
  name: 'Tranças da Cida',
  category: 'beleza',
  description: 'Turbantes, brincos e tranças feitos com carinho na Feira da Aurora.',
  services: [
    { name: 'Turbante', price: 45 },
    { name: 'Box braids', price: 180 },
  ],
  opening_hours: 'Sáb e Dom, 9h às 17h',
  whatsapp: null,
}

/** Turns a voice recording into an editable storefront draft. */
export async function generateStorefront(audio: Blob): Promise<StorefrontDraft> {
  void audio
  return { ...FIXED_DRAFT, services: [...FIXED_DRAFT.services] }
}

/** Uploads photos and saves the storefront for the signed-in owner. */
export async function saveStorefront(draft: StorefrontDraft, photos: File[], consent: boolean): Promise<Business> {
  // TODO(sprint 5): upload photos to storage (photos/<user_id>/...) and insert into businesses.
  void photos
  const now = new Date().toISOString()
  return {
    id: 'fixed-new-business',
    owner_id: null,
    neighborhood_id: 'a0000000-0000-4000-8000-000000000001',
    name: draft.name ?? 'Minha barraca',
    category: draft.category ?? 'outros',
    description: draft.description,
    services: draft.services,
    opening_hours: draft.opening_hours,
    whatsapp: draft.whatsapp,
    photos: [],
    lat: null,
    lng: null,
    seal_status: 'pending',
    lgpd_consent_at: consent ? now : null,
    created_at: now,
  }
}
