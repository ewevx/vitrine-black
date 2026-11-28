import { createClient } from '@supabase/supabase-js'

/**
 * Single Supabase client for the whole app.
 * Only the public URL and anon key live in the front-end;
 * every privileged call (e.g. Groq) goes through an Edge Function.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** True when both env vars are present; the UI uses it to show a setup hint. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  console.warn(
    '[circula] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are missing. Copy .env.example to .env and fill them in.',
  )
}

// Fallback values keep the app booting so the setup message can render.
export const supabase = createClient(
  supabaseUrl ?? 'http://localhost:54321',
  supabaseAnonKey ?? 'missing-anon-key',
)

/** Demo mode enables offline fixtures for the voice storefront (Phase 5). */
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'
