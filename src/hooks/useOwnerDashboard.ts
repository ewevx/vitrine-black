import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/auth'
import { currentMonthStart, nextMonthStart } from '../lib/format'
import type { Business } from '../types'

interface DashboardState {
  business: Business | null
  checkinsCount: number
  newCustomers: number
  totalBrl: number
}

const EMPTY: DashboardState = { business: null, checkinsCount: 0, newCustomers: 0, totalBrl: 0 }

/** Loads the owner's (first) stall and this month's numbers from its check-ins. */
async function loadDashboard(userId: string): Promise<DashboardState> {
  const { data: business, error } = await supabase
    .from('businesses')
    .select('*')
    .eq('owner_id', userId)
    .order('created_at')
    .limit(1)
    .maybeSingle()
  if (error) throw error
  if (!business) return EMPTY

  // RLS lets owners read every check-in at their own stall (amounts and dates only are used).
  const { data: rows, error: checkinsError } = await supabase
    .from('checkins')
    .select('user_id, amount_brl, checkin_date')
    .eq('business_id', business.id)
  if (checkinsError) throw checkinsError

  const monthStart = currentMonthStart()
  const monthEnd = nextMonthStart(monthStart)
  const firstVisit = new Map<string, string>()
  let checkinsCount = 0
  let totalBrl = 0

  for (const row of rows ?? []) {
    const date = row.checkin_date as string
    const userKey = row.user_id as string
    const seen = firstVisit.get(userKey)
    if (!seen || date < seen) firstVisit.set(userKey, date)
    if (date >= monthStart && date < monthEnd) {
      checkinsCount++
      totalBrl += Number(row.amount_brl)
    }
  }

  // New customer = first-ever check-in at this stall happened this month.
  let newCustomers = 0
  for (const date of firstVisit.values()) {
    if (date >= monthStart && date < monthEnd) newCustomers++
  }

  return { business: business as Business, checkinsCount, newCustomers, totalBrl }
}

/** Owner dashboard numbers for the current month. */
export function useOwnerDashboard(): DashboardState & { loading: boolean } {
  const { user, loading: sessionLoading } = useSession()
  const userId = user?.id ?? null

  const [state, setState] = useState<DashboardState>(EMPTY)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (sessionLoading) return
    let cancelled = false

    if (!userId) {
      setState(EMPTY)
      setLoading(false)
      return
    }

    setLoading(true)
    loadDashboard(userId)
      .then((next) => {
        if (!cancelled) setState(next)
      })
      .catch((err) => {
        if (!cancelled) console.error('[circula] useOwnerDashboard failed', err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId, sessionLoading])

  return { ...state, loading: loading || sessionLoading }
}
