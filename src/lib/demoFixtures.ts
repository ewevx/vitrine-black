import type { StorefrontDraft } from '../types'

/**
 * Offline fallback for the voice storefront (VITE_DEMO_MODE=true).
 * Mirrors what generate-storefront returns for Cida's recording, so the demo
 * works even without internet at the event. Values match supabase/seed.sql.
 */
export const DEMO_STOREFRONT_DRAFT: StorefrontDraft = {
  name: 'Tranças da Cida',
  category: 'beleza',
  description:
    'Turbantes, brincos e tranças feitos à mão. Há 15 anos cuidando da coroa de quem passa pela Aurora.',
  services: [
    { name: 'Box braids', price: 180 },
    { name: 'Turbante', price: 45 },
    { name: 'Brinco artesanal', price: 25 },
  ],
  opening_hours: 'Sáb e dom, 15h às 21h',
  whatsapp: '81900000001',
}

/** Fake "thinking" time so the "gerando sua vitrine..." animation is visible offline. */
export const DEMO_GENERATION_DELAY_MS = 1800

/** Returns a fresh copy so the editable preview never mutates the fixture. */
export function demoStorefrontDraft(): StorefrontDraft {
  return {
    ...DEMO_STOREFRONT_DRAFT,
    services: DEMO_STOREFRONT_DRAFT.services.map((s) => ({ ...s })),
  }
}
