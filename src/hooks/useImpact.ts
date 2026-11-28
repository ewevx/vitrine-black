import type { Category, NeighborhoodImpact } from '../types'

// TODO(sprint 4): query the neighborhood_impact view by slug every 5 s
// (the public counter cannot use Realtime because of RLS) and compute byCategory.
const FIXED_BY_CATEGORY: { category: Category; total: number }[] = [
  { category: 'beleza', total: 420 },
  { category: 'comida', total: 310 },
  { category: 'moda', total: 260 },
  { category: 'cultura', total: 120 },
  { category: 'servicos', total: 80 },
]

/** Live impact numbers for a pilot location (e.g. "feira-da-aurora"). */
export function useImpact(slug: string): {
  impact: NeighborhoodImpact | null
  byCategory: { category: Category; total: number }[]
  loading: boolean
} {
  const impact: NeighborhoodImpact = {
    neighborhood_id: 'a0000000-0000-4000-8000-000000000001',
    name: 'Feira da Aurora',
    slug,
    month: '2026-11-01',
    total_brl: FIXED_BY_CATEGORY.reduce((sum, c) => sum + c.total, 0),
    unique_customers: 11,
    active_businesses: 8,
  }
  return { impact, byCategory: FIXED_BY_CATEGORY, loading: false }
}
