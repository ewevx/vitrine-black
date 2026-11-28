/** Formatting helpers, always in pt-BR. */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Formats a number as Brazilian Real, e.g. 1234.5 -> "R$ 1.234,50". */
export function formatBRL(value: number): string {
  return brl.format(value)
}

const dateFmt = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Recife',
})

/** Formats an ISO timestamp in Recife time, e.g. "28 de nov., 14:30". */
export function formatDateTime(iso: string): string {
  return dateFmt.format(new Date(iso))
}

/** Returns the first day of the current month (YYYY-MM-01) in Recife time. */
export function currentMonthStart(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Recife',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date())
  const year = parts.find((p) => p.type === 'year')?.value
  const month = parts.find((p) => p.type === 'month')?.value
  return `${year}-${month}-01`
}

/** Returns the first day of the month after `monthStart` (YYYY-MM-01). */
export function nextMonthStart(monthStart: string): string {
  const [year, month] = monthStart.split('-').map(Number)
  const nextYear = month === 12 ? year + 1 : year
  const nextMonth = month === 12 ? 1 : month + 1
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`
}
