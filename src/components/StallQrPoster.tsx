import { QRCodeSVG } from 'qrcode.react'
import { cn } from '@/lib/utils'
import { stallQrUrl } from './qrPayload'

interface StallQrPosterProps {
  businessId: string
  businessName: string
  /** "card" inside the dashboard; "full" for the full-screen view and the printed sign. */
  variant?: 'card' | 'full'
  className?: string
}

/**
 * Check-in QR as a printable market sign. The QR encodes /negocio/{id}?checkin=1,
 * so any phone camera opens the stall page straight on the amount step.
 */
export default function StallQrPoster({ businessId, businessName, variant = 'card', className }: StallQrPosterProps) {
  const full = variant === 'full'
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 border-4 border-ink bg-white text-center text-ink',
        full ? 'p-6' : 'p-4',
        className,
      )}
    >
      <p className={cn('poster', full ? 'text-6xl' : 'text-3xl')}>{/* Non-breaking hyphen keeps "check-in" on one line. */}
        Fez compra? Faça check{'‑'}in!</p>
      <QRCodeSVG
        value={stallQrUrl(businessId)}
        size={full ? 360 : 200}
        level="M"
        marginSize={2}
        bgColor="#ffffff"
        fgColor="#1d1410"
        title={`QR de check-in da barraca ${businessName}`}
        className="h-auto max-w-full"
      />
      <p className={cn('poster', full ? 'text-5xl' : 'text-2xl')}>{businessName}</p>
      <p className={cn('label-caps', full ? 'text-xl' : 'text-sm')}>
        Aponte a câmera · Vitrine Black · Feira da Aurora
      </p>
    </div>
  )
}
