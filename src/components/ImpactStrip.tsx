import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useImpact } from '@/hooks/useImpact'

const PILOT_SLUG = 'feira-da-aurora'
const brlWhole = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

/**
 * Live "R$ X circularam na feira" strip on the home screen, linking to the
 * full projector counter (Tela 6). Shows the real number to motivate buyers (H3).
 */
export default function ImpactStrip() {
  const { impact } = useImpact(PILOT_SLUG)

  return (
    <Link
      to={`/impacto/${PILOT_SLUG}`}
      className="-mx-4 flex min-h-16 items-center justify-between gap-3 border-b-4 border-ink bg-ink px-4 py-3 text-white hover:bg-ink/90"
    >
      <span className="flex flex-col">
        <span className="label-caps flex items-center gap-2 text-sm text-gold">
          <span className="relative flex size-2.5" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping bg-gold opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2.5 bg-gold" />
          </span>
          Ao vivo
        </span>
        <span className="text-base">
          {impact ? (
            <>
              <strong className="poster text-2xl text-gold">{brlWhole.format(impact.total_brl)}</strong> circularam na
              feira este mês
            </>
          ) : (
            'Veja quanto já circulou na feira'
          )}
        </span>
      </span>
      <span className="label-caps flex shrink-0 items-center gap-1 text-base">
        Contador <ArrowRight className="size-5" aria-hidden="true" />
      </span>
    </Link>
  )
}
