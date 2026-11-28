import { supabase } from './supabase'
import { currentMonthStart, nextMonthStart } from './format'

/** Challenge size used when no challenge exists for the month (column default). */
const DEFAULT_REQUIRED = 3

/** Postgres unique_violation: one check-in per customer, per stall, per day. */
const UNIQUE_VIOLATION = '23505'

export type CheckinResult =
  | { ok: true; distinctCount: number; required: number }
  | { ok: false; error: 'duplicate' | 'auth' | 'unknown' }

/**
 * Number of distinct stalls the user checked in at this month (Recife time),
 * plus the size of this month's challenge. Shared with useChallenge.
 */
export async function fetchMonthProgress(
  userId: string,
): Promise<{ distinctCount: number; required: number } | null> {
  const monthStart = currentMonthStart()
  const [checkinsRes, challengeRes] = await Promise.all([
    supabase
      .from('checkins')
      .select('business_id')
      // Owners can also read check-ins at their own stalls, so filter by user explicitly.
      .eq('user_id', userId)
      .gte('checkin_date', monthStart)
      .lt('checkin_date', nextMonthStart(monthStart)),
    supabase
      .from('challenges')
      .select('required_distinct_businesses')
      .eq('month', monthStart)
      // Same pick as the on_checkin_reward trigger.
      .order('required_distinct_businesses')
      .limit(1)
      .maybeSingle(),
  ])

  if (checkinsRes.error || challengeRes.error) return null

  const distinctCount = new Set(checkinsRes.data.map((c) => c.business_id as string)).size
  const required = challengeRes.data
    ? Number(challengeRes.data.required_distinct_businesses)
    : DEFAULT_REQUIRED
  return { distinctCount, required }
}

/**
 * Records a check-in (QR at the stall) with the amount spent.
 * The date is forced to "today" by a trigger; the cashback is granted by another trigger.
 */
export async function createCheckin(businessId: string, amount: number): Promise<CheckinResult> {
  const { data: sessionData } = await supabase.auth.getSession()
  const userId = sessionData.session?.user.id
  if (!userId) return { ok: false, error: 'auth' }

  const { error } = await supabase
    .from('checkins')
    .insert({ user_id: userId, business_id: businessId, amount_brl: amount })

  if (error) {
    if (error.code === UNIQUE_VIOLATION) return { ok: false, error: 'duplicate' }
    console.error('[circula] createCheckin failed', error)
    return { ok: false, error: 'unknown' }
  }

  const progress = await fetchMonthProgress(userId)
  if (!progress) return { ok: false, error: 'unknown' }
  return { ok: true, ...progress }
}
