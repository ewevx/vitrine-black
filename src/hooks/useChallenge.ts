import { useCallback } from 'react'
import type { Challenge, Checkin } from '../types'

// TODO(sprint 4): replace fixed data with Supabase queries
// (current month's challenge, the user's checkins, sum of wallet_entries).
const FIXED_CHALLENGE: Challenge = {
  id: 'c0000000-0000-4000-8000-000000000001',
  title: '3 barracas, R$ 15 de cashback',
  month: '2026-11-01',
  required_distinct_businesses: 3,
  cashback_brl: 15,
  sponsor_name: 'Banco Raiz',
}

const FIXED_CHECKINS: Checkin[] = [
  {
    id: 'fixed-checkin-1',
    user_id: '00000000-0000-4000-8000-000000000001',
    business_id: 'b0000000-0000-4000-8000-000000000001',
    amount_brl: 30,
    checkin_date: '2026-11-21',
    created_at: '2026-11-21T14:00:00.000Z',
  },
  {
    id: 'fixed-checkin-2',
    user_id: '00000000-0000-4000-8000-000000000001',
    business_id: 'b0000000-0000-4000-8000-000000000002',
    amount_brl: 20,
    checkin_date: '2026-11-22',
    created_at: '2026-11-22T15:30:00.000Z',
  },
]

/** Current month's challenge and the signed-in user's progress. */
export function useChallenge(): {
  challenge: Challenge | null
  distinctCount: number
  walletTotal: number
  checkins: Checkin[]
  loading: boolean
  refresh: () => Promise<void>
} {
  // TODO(sprint 4): reload from Supabase.
  const refresh = useCallback(async () => {}, [])

  return {
    challenge: FIXED_CHALLENGE,
    distinctCount: new Set(FIXED_CHECKINS.map((c) => c.business_id)).size,
    walletTotal: 0,
    checkins: FIXED_CHECKINS,
    loading: false,
    refresh,
  }
}
