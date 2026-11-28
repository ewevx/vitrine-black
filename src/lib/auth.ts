import { useEffect, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from './supabase'

/** Password shared by every seeded demo user (see supabase/seed.sql). */
const DEMO_PASSWORD = 'circula123'

/** Signs in a seeded demo user, e.g. "lucas@demo.test". */
export async function signInDemo(email: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase.auth.signInWithPassword({ email, password: DEMO_PASSWORD })
  return error ? { ok: false, error: error.message } : { ok: true }
}

/**
 * Signs in an anonymous visitor: a real, temporary Supabase user with no e-mail.
 * Each person at the fair gets their own challenge (0 of 3), check-ins and cashback.
 * Requires "Allow anonymous sign-ins" in Supabase Auth settings.
 */
export async function signInVisitor(): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabase.auth.signInAnonymously()
  return error ? { ok: false, error: error.message } : { ok: true }
}

/** Ends the current session. */
export async function signOut(): Promise<void> {
  await supabase.auth.signOut()
}

/** Current auth session, kept in sync with Supabase auth events. */
export function useSession(): { session: Session | null; user: User | null; loading: boolean } {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setLoading(false)
    })
    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [])

  return { session, user: session?.user ?? null, loading }
}
