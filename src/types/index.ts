/** Shared types mirroring supabase/migrations/001_init.sql. */

export type Category = 'beleza' | 'comida' | 'moda' | 'servicos' | 'cultura' | 'outros'

export const CATEGORY_LABELS: Record<Category, string> = {
  beleza: 'Beleza',
  comida: 'Comida',
  moda: 'Moda',
  servicos: 'Serviços',
  cultura: 'Cultura',
  outros: 'Outros',
}

export type SealStatus = 'pending' | 'verified'

export interface Neighborhood {
  id: string
  name: string
  slug: string
  city: string
  lat: number
  lng: number
}

export interface Service {
  name: string
  price: number | null
}

export interface Business {
  id: string
  owner_id: string | null
  neighborhood_id: string
  name: string
  category: Category
  description: string | null
  services: Service[]
  opening_hours: string | null
  whatsapp: string | null
  photos: string[]
  lat: number | null
  lng: number | null
  seal_status: SealStatus
  lgpd_consent_at: string | null
  created_at: string
}

export interface Checkin {
  id: string
  user_id: string
  business_id: string
  amount_brl: number
  checkin_date: string
  created_at: string
}

export type ReviewStatus = 'published' | 'pending_moderation' | 'rejected'

export interface Review {
  id: string
  checkin_id: string
  rating: number
  comment: string | null
  status: ReviewStatus
  created_at: string
}

export interface Challenge {
  id: string
  title: string
  month: string
  required_distinct_businesses: number
  cashback_brl: number
  sponsor_name: string | null
}

export interface WalletEntry {
  id: string
  user_id: string
  challenge_id: string
  amount_brl: number
  created_at: string
}

export interface NeighborhoodImpact {
  neighborhood_id: string
  name: string
  slug: string
  month: string
  total_brl: number
  unique_customers: number
  active_businesses: number
}

/** JSON returned by the generate-storefront Edge Function (Phase 5). */
export interface StorefrontDraft {
  name: string | null
  category: Category | null
  description: string | null
  services: Service[]
  opening_hours: string | null
  whatsapp: string | null
}
