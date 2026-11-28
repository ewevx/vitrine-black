import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { currentMonthStart } from '../lib/format'
import type { Category, NeighborhoodImpact } from '../types'

/**
 * Polling interval for the public counter. Realtime is not used because RLS
 * hides checkins from anonymous viewers, so they would never receive events.
 */
const POLL_MS = 5000

type CategoryTotal = { category: Category; total: number }

/** Reads this month's aggregates for one pilot location. */
async function loadImpact(
  slug: string,
): Promise<{ impact: NeighborhoodImpact | null; byCategory: CategoryTotal[] }> {
  const month = currentMonthStart()

  const [impactRes, categoryRes] = await Promise.all([
    supabase.from('neighborhood_impact').select('*').eq('slug', slug).eq('month', month).maybeSingle(),
    supabase
      .from('neighborhood_category_impact')
      .select('category, total_brl')
      .eq('slug', slug)
      .eq('month', month),
  ])
  if (impactRes.error) throw impactRes.error
  // The ranking is secondary: if it fails (e.g. migration 002 not applied), keep the main counter alive.
  if (categoryRes.error) console.error('[circula] category impact failed', categoryRes.error)

  let impact: NeighborhoodImpact | null = null
  if (impactRes.data) {
    impact = {
      ...(impactRes.data as NeighborhoodImpact),
      total_brl: Number(impactRes.data.total_brl),
      unique_customers: Number(impactRes.data.unique_customers),
      active_businesses: Number(impactRes.data.active_businesses),
    }
  } else {
    // No check-ins yet this month: show the location with zeroed numbers.
    const { data: hood, error } = await supabase
      .from('neighborhoods')
      .select('id, name, slug')
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw error
    if (hood) {
      impact = {
        neighborhood_id: hood.id as string,
        name: hood.name as string,
        slug: hood.slug as string,
        month,
        total_brl: 0,
        unique_customers: 0,
        active_businesses: 0,
      }
    }
  }

  const byCategory = (categoryRes.data ?? [])
    .map((row) => ({ category: row.category as Category, total: Number(row.total_brl) }))
    .sort((a, b) => b.total - a.total)

  return { impact, byCategory }
}

/** Live impact numbers for a pilot location (e.g. "feira-da-aurora"), refreshed every 5 s. */
export function useImpact(slug: string): {
  impact: NeighborhoodImpact | null
  byCategory: CategoryTotal[]
  loading: boolean
} {
  const [impact, setImpact] = useState<NeighborhoodImpact | null>(null)
  const [byCategory, setByCategory] = useState<CategoryTotal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    setLoading(true)
    setImpact(null)
    setByCategory([])

    // Chained timeouts (not setInterval) so slow responses never overlap.
    const tick = async () => {
      try {
        const next = await loadImpact(slug)
        if (cancelled) return
        setImpact(next.impact)
        setByCategory(next.byCategory)
      } catch (err) {
        // Keep the last numbers on screen; the next tick retries.
        if (!cancelled) console.error('[circula] useImpact failed', err)
      } finally {
        if (!cancelled) {
          setLoading(false)
          timer = setTimeout(tick, POLL_MS)
        }
      }
    }
    void tick()

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [slug])

  return { impact, byCategory, loading }
}
