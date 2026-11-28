import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Business, Review } from '../types'

/** Loads one stall and its published reviews. */
export function useBusiness(id: string): {
  business: Business | null
  reviews: Review[]
  loading: boolean
  error: string | null
} {
  const [business, setBusiness] = useState<Business | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    async function load() {
      const { data, error: bizErr } = await supabase.from('businesses').select('*').eq('id', id).maybeSingle()
      if (cancelled) return
      if (bizErr || !data) {
        setError(bizErr ? 'Não foi possível carregar a barraca.' : 'Barraca não encontrada.')
        setBusiness(null)
        setReviews([])
        setLoading(false)
        return
      }
      setBusiness(data as Business)

      // Reviews link to the stall through their check-in.
      // NOTE: RLS on checkins hides other users' rows, so for anonymous visitors this
      // inner join returns nothing. Needs a public view or reviews.business_id to fix.
      const { data: revData } = await supabase
        .from('reviews')
        .select('id, checkin_id, rating, comment, status, created_at, checkins!inner(business_id)')
        .eq('checkins.business_id', id)
        .eq('status', 'published')
        .order('created_at', { ascending: false })
      if (cancelled) return

      setReviews(
        (revData ?? []).map((r) => ({
          id: r.id,
          checkin_id: r.checkin_id,
          rating: r.rating,
          comment: r.comment,
          status: r.status,
          created_at: r.created_at,
        })) as Review[],
      )
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id])

  return { business, reviews, loading, error }
}
