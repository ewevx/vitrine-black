import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/auth'
import { currentMonthStart, nextMonthStart } from '../lib/format'
import type { Challenge, Checkin } from '../types'

interface ChallengeState {
  challenge: Challenge | null
  distinctCount: number
  walletTotal: number
  checkins: Checkin[]
}

const EMPTY: ChallengeState = { challenge: null, distinctCount: 0, walletTotal: 0, checkins: [] }

/** Loads the month's challenge (public) and, when signed in, the user's progress. */
async function loadChallengeState(userId: string | null): Promise<ChallengeState> {
  const monthStart = currentMonthStart()
  const monthEnd = nextMonthStart(monthStart)

  const challengeRes = await supabase
    .from('challenges')
    .select('*')
    .eq('month', monthStart)
    // Same pick as the on_checkin_reward trigger.
    .order('required_distinct_businesses')
    .limit(1)
    .maybeSingle()
  if (challengeRes.error) throw challengeRes.error

  const challenge: Challenge | null = challengeRes.data
    ? {
        ...(challengeRes.data as Challenge),
        required_distinct_businesses: Number(challengeRes.data.required_distinct_businesses),
        cashback_brl: Number(challengeRes.data.cashback_brl),
      }
    : null

  if (!userId) return { ...EMPTY, challenge }

  const [checkinsRes, walletRes] = await Promise.all([
    supabase
      .from('checkins')
      .select('*')
      // Owners can also read check-ins at their own stalls, so filter by user explicitly.
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    supabase.from('wallet_entries').select('amount_brl').eq('user_id', userId),
  ])
  if (checkinsRes.error) throw checkinsRes.error
  if (walletRes.error) throw walletRes.error

  const checkins = (checkinsRes.data ?? []).map((c) => ({
    ...(c as Checkin),
    amount_brl: Number(c.amount_brl),
  }))
  const monthCheckins = checkins.filter((c) => c.checkin_date >= monthStart && c.checkin_date < monthEnd)
  const distinctCount = new Set(monthCheckins.map((c) => c.business_id)).size
  const walletTotal = (walletRes.data ?? []).reduce((sum, w) => sum + Number(w.amount_brl), 0)

  return { challenge, distinctCount, walletTotal, checkins }
}

/**
 * Current month's challenge and the signed-in user's progress.
 * `checkins` is the user's full history (newest first); `distinctCount` counts only this month.
 * Call `refresh()` after createCheckin to update the progress bar.
 */
export function useChallenge(): ChallengeState & {
  loading: boolean
  refresh: () => Promise<void>
} {
  const { user, loading: sessionLoading } = useSession()
  const userId = user?.id ?? null

  const [state, setState] = useState<ChallengeState>(EMPTY)
  const [loading, setLoading] = useState(true)
  // Ignores responses from stale requests (e.g. user switched mid-load).
  const requestId = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++requestId.current
    try {
      const next = await loadChallengeState(userId)
      if (id === requestId.current) setState(next)
    } catch (err) {
      console.error('[circula] useChallenge failed', err)
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (sessionLoading) return
    setLoading(true)
    void refresh()
    const ids = requestId
    return () => {
      // Invalidate in-flight requests on unmount or user change.
      ids.current++
    }
  }, [refresh, sessionLoading])

  return { ...state, loading: loading || sessionLoading, refresh }
}
