import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Business, Category } from '../types'

/** Lists verified stalls, optionally filtered by category. */
export function useBusinesses(category?: Category): {
  businesses: Business[]
  loading: boolean
  error: string | null
} {
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    let query = supabase.from('businesses').select('*').eq('seal_status', 'verified').order('name')
    if (category) query = query.eq('category', category)

    query.then(({ data, error: err }) => {
      if (cancelled) return
      if (err) {
        setError('Não foi possível carregar as barracas.')
        setBusinesses([])
      } else {
        setBusinesses((data ?? []) as Business[])
      }
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [category])

  return { businesses, loading, error }
}
