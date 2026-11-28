// Supabase Edge Function: generate-storefront
// Voice recording -> Groq Whisper transcription -> Groq LLM -> storefront JSON.
// The Groq key lives only here (supabase secrets set GROQ_API_KEY=...), never in the front-end.

import { createClient } from 'npm:@supabase/supabase-js@2'

const GROQ_BASE = 'https://api.groq.com/openai/v1'
const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY') ?? ''
const WHISPER_MODEL = Deno.env.get('GROQ_WHISPER_MODEL') || 'whisper-large-v3'
const LLM_MODEL = Deno.env.get('GROQ_LLM_MODEL') || 'llama-3.3-70b-versatile'

/** Groq accepts up to 25 MB; a 2-minute voice note is far smaller. */
const MAX_AUDIO_BYTES = 20 * 1024 * 1024
const MAX_DESCRIPTION = 280

const CATEGORIES = ['beleza', 'comida', 'moda', 'servicos', 'cultura', 'outros'] as const
type Category = (typeof CATEGORIES)[number]

interface Service {
  name: string
  price: number | null
}

interface StorefrontDraft {
  name: string | null
  category: Category | null
  description: string | null
  services: Service[]
  opening_hours: string | null
  whatsapp: string | null
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

/** Friendly pt-BR error for the UI; details go to the function logs only. */
function fail(status: number, message: string, detail?: unknown): Response {
  if (detail !== undefined) console.error('[generate-storefront]', message, detail)
  return json({ error: message }, status)
}

const SYSTEM_PROMPT = `Você ajuda expositores negros da Feira da Aurora (Recife) a criar a vitrine da barraca.
Recebe a transcrição de um áudio em que a pessoa responde:
1) Qual o nome da sua barraca? 2) O que você vende e por quanto? 3) Em que dias e horários você está na feira?

Responda SOMENTE com um objeto JSON, sem texto antes ou depois, neste formato:
{
  "name": string | null,
  "category": "beleza" | "comida" | "moda" | "servicos" | "cultura" | "outros" | null,
  "description": string | null,
  "services": [{ "name": string, "price": number | null }],
  "opening_hours": string | null,
  "whatsapp": string | null
}

Regras:
- Escreva em português do Brasil, com tom acolhedor e que valorize o trabalho da pessoa.
- "description": até 280 caracteres, baseada só no que foi dito.
- NUNCA invente preço, telefone ou horário que não foi dito: use null.
- "price" é um número em reais (ex.: 45 ou 12.5), sem "R$".
- "whatsapp": só dígitos com DDD (ex.: "81999999999"), apenas se a pessoa disse o número.
- "opening_hours": curto, ex.: "Sáb e dom, 15h às 21h".
- "category" deve ser exatamente uma das opções; se não der para saber, use "outros".`

function toNullableString(value: unknown, maxLength?: number): string | null | undefined {
  if (value === null || value === undefined) return null
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return null
  return maxLength ? trimmed.slice(0, maxLength) : trimmed
}

/** Parses 45, "45", "R$ 12,50" or "1.500,00". Unreadable prices become null (never guessed). */
function toPrice(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? Math.round(value * 100) / 100 : null
  if (typeof value !== 'string') return null
  let cleaned = value.replace(/[^\d,.]/g, '')
  // pt-BR format: "." groups thousands and "," marks decimals.
  if (cleaned.includes(',')) cleaned = cleaned.replace(/\./g, '').replace(',', '.')
  const n = Number(cleaned)
  return cleaned && Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null
}

/** Keeps only plausible Brazilian numbers (DDD + 8/9 digits), dropping a leading 55. */
function toWhatsapp(value: unknown): string | null | undefined {
  const str = toNullableString(value)
  if (str === undefined) return undefined
  if (str === null) return null
  let digits = str.replace(/\D/g, '')
  if (digits.length >= 12 && digits.startsWith('55')) digits = digits.slice(2)
  return digits.length === 10 || digits.length === 11 ? digits : null
}

/** Validates the LLM output; returns null when it is not usable (caller retries once). */
function validateDraft(raw: unknown): StorefrontDraft | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>

  const name = toNullableString(obj.name, 80)
  const description = toNullableString(obj.description, MAX_DESCRIPTION)
  const opening_hours = toNullableString(obj.opening_hours, 120)
  const whatsapp = toWhatsapp(obj.whatsapp)
  if (name === undefined || description === undefined || opening_hours === undefined || whatsapp === undefined) {
    return null
  }

  let category: Category | null = null
  if (obj.category !== null && obj.category !== undefined) {
    if (typeof obj.category !== 'string') return null
    const normalized = obj.category
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
    if (!(CATEGORIES as readonly string[]).includes(normalized)) return null
    category = normalized as Category
  }

  const rawServices = obj.services ?? []
  if (!Array.isArray(rawServices)) return null
  const services: Service[] = []
  for (const item of rawServices) {
    if (!item || typeof item !== 'object') return null
    const s = item as Record<string, unknown>
    const serviceName = toNullableString(s.name, 80)
    if (serviceName === undefined) return null
    if (serviceName) services.push({ name: serviceName, price: toPrice(s.price) })
  }

  return { name, category, description, services: services.slice(0, 12), opening_hours, whatsapp }
}

async function transcribe(audio: File): Promise<string> {
  const form = new FormData()
  // Whisper infers the format from the file name, so keep a proper extension.
  const ext = audio.type.includes('mp4') ? 'm4a' : audio.type.includes('mpeg') ? 'mp3' : audio.type.includes('ogg') ? 'ogg' : audio.type.includes('wav') ? 'wav' : 'webm'
  form.append('file', audio, `vitrine.${ext}`)
  form.append('model', WHISPER_MODEL)
  form.append('language', 'pt')
  form.append('response_format', 'json')
  form.append('temperature', '0')

  const res = await fetch(`${GROQ_BASE}/audio/transcriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${GROQ_API_KEY}` },
    body: form,
  })
  if (!res.ok) throw new Error(`whisper ${res.status}: ${await res.text()}`)
  const data = (await res.json()) as { text?: string }
  return (data.text ?? '').trim()
}

async function askLlm(transcript: string, hint: string | null): Promise<unknown> {
  const user = hint
    ? `Dica do expositor: ${hint}\n\nTranscrição do áudio:\n${transcript}`
    : `Transcrição do áudio:\n${transcript}`

  const res = await fetch(`${GROQ_BASE}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: LLM_MODEL,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: user },
      ],
    }),
  })
  if (!res.ok) throw new Error(`llm ${res.status}: ${await res.text()}`)
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  const content = data.choices?.[0]?.message?.content ?? ''
  try {
    return JSON.parse(content)
  } catch {
    // Some models wrap JSON in prose or code fences: grab the outermost object.
    const match = content.match(/\{[\s\S]*\}/)
    return match ? JSON.parse(match[0]) : null
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return fail(405, 'Método não permitido.')

  if (!GROQ_API_KEY) return fail(500, 'A geração da vitrine não está configurada.', 'GROQ_API_KEY missing')

  // Only signed-in users may spend Groq credits (the anon key alone is not enough).
  const authHeader = req.headers.get('Authorization') ?? ''
  const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
    global: { headers: { Authorization: authHeader } },
  })
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) return fail(401, 'Entre na sua conta para criar a vitrine.')

  let audio: File
  let hint: string | null = null
  try {
    const form = await req.formData()
    const file = form.get('audio')
    if (!(file instanceof File)) return fail(400, 'Não recebemos o áudio. Grave de novo, por favor.')
    audio = file
    const rawHint = form.get('business_hint')
    hint = typeof rawHint === 'string' && rawHint.trim() ? rawHint.trim().slice(0, 200) : null
  } catch (err) {
    return fail(400, 'Não recebemos o áudio. Grave de novo, por favor.', err)
  }

  if (audio.size === 0) return fail(400, 'O áudio veio vazio. Grave de novo, por favor.')
  if (audio.size > MAX_AUDIO_BYTES) return fail(413, 'O áudio ficou grande demais. Tente um áudio de até 2 minutos.')

  let transcript: string
  try {
    transcript = await transcribe(audio)
  } catch (err) {
    return fail(502, 'Não conseguimos ouvir o áudio agora. Tente de novo em instantes.', err)
  }
  if (transcript.length < 5) return fail(422, 'Não deu para entender o áudio. Fale mais perto do celular e tente de novo.')

  // Validate the JSON; if invalid, try exactly once more.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const draft = validateDraft(await askLlm(transcript, hint))
      if (draft) return json({ draft, transcript })
      console.error('[generate-storefront] invalid draft on attempt', attempt)
    } catch (err) {
      console.error('[generate-storefront] llm attempt', attempt, err)
    }
  }
  return fail(502, 'Não conseguimos montar sua vitrine agora. Tente de novo ou preencha à mão.')
})
