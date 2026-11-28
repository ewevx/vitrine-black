const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

/**
 * Extracts the stall id from a scanned QR code.
 * Accepts the printed URL format ("https://…/negocio/{id}?checkin=1") or a bare UUID.
 */
export function parseStallQr(text: string): string | null {
  const raw = text.trim()
  const fromPath = raw.match(new RegExp(`/negocio/(${UUID.source})`, 'i'))
  if (fromPath) return fromPath[1].toLowerCase()
  const bare = raw.match(new RegExp(`^${UUID.source}$`, 'i'))
  return bare ? bare[0].toLowerCase() : null
}

/** URL printed on the stall's QR code (Tela 5). Opening it with any camera app starts the check-in. */
export function stallQrUrl(businessId: string): string {
  return `${window.location.origin}/negocio/${businessId}?checkin=1`
}
