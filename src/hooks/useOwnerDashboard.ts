import type { Business } from '../types'

// TODO(sprint 6): load the signed-in owner's business and aggregate its checkins.
const FIXED_BUSINESS: Business = {
  id: 'b0000000-0000-4000-8000-000000000001',
  owner_id: '00000000-0000-4000-8000-000000000002',
  neighborhood_id: 'a0000000-0000-4000-8000-000000000001',
  name: 'Tranças da Cida',
  category: 'beleza',
  description: 'Turbantes, brincos e tranças feitos com carinho na Feira da Aurora.',
  services: [{ name: 'Turbante', price: 45 }],
  opening_hours: 'Sáb e Dom, 9h às 17h',
  whatsapp: null,
  photos: [],
  lat: -8.06,
  lng: -34.88,
  seal_status: 'verified',
  lgpd_consent_at: '2026-11-01T12:00:00.000Z',
  created_at: '2026-11-01T12:00:00.000Z',
}

/** Owner dashboard numbers for the current month. */
export function useOwnerDashboard(): {
  business: Business | null
  checkinsCount: number
  newCustomers: number
  totalBrl: number
  loading: boolean
} {
  return { business: FIXED_BUSINESS, checkinsCount: 6, newCustomers: 4, totalBrl: 210, loading: false }
}
