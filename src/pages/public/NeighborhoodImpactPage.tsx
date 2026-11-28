import { ArrowLeft, Maximize } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AnimatedNumber from '@/components/AnimatedNumber'
import CategoryIcon from '@/components/CategoryIcon'
import { useImpact } from '@/hooks/useImpact'
import { formatBRL } from '@/lib/format'
import { CATEGORY_LABELS } from '@/types'

/** Whole reais for the giant number ("R$ 1.478"); cents would only add noise on a projector. */
const brlWhole = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const intFmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })

/** "2026-11-01" -> "novembro de 2026" (noon avoids timezone day shifts). */
function monthLabel(month: string): string {
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(`${month.slice(0, 10)}T12:00:00`))
}

/**
 * Tela 6: public projector counter, "R$ X circularam na {local} este mês".
 * Numbers come from useImpact (polls every 5 s); each new check-in makes the total count up
 * and flashes a "+R$ N" stamp. Rendered outside AppLayout to fill the whole screen.
 */
export default function NeighborhoodImpactPage() {
  const { local = 'feira-da-aurora' } = useParams()
  const { impact, byCategory, loading } = useImpact(local)
  const total = impact?.total_brl ?? null

  // Detect increases during render (React "previous value in state" pattern).
  const [prevTotal, setPrevTotal] = useState<number | null>(null)
  const [bump, setBump] = useState<{ amount: number; id: number } | null>(null)
  if (total !== prevTotal) {
    setPrevTotal(total)
    if (prevTotal !== null && total !== null && total > prevTotal) {
      setBump({ amount: total - prevTotal, id: (bump?.id ?? 0) + 1 })
    }
  }

  // Hide the "+R$ N" stamp a few seconds after it appears.
  useEffect(() => {
    if (!bump) return
    const timer = setTimeout(() => setBump(null), 5000)
    return () => clearTimeout(timer)
  }, [bump])

  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const appUrl = `${window.location.origin}/`
  const maxCategory = Math.max(1, ...byCategory.map((c) => c.total))

  if (loading && !impact) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ink">
        <p className="poster animate-pulse text-6xl text-gold">Vitrine Black</p>
      </div>
    )
  }

  if (!impact) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-ink p-8 text-center text-white">
        <p className="poster text-6xl text-gold">Local não encontrado</p>
        <Link to="/impacto/feira-da-aurora" className="label-caps text-xl underline underline-offset-4">
          Ver a Feira da Aurora
        </Link>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-ink text-white">
      {/* Top band */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-gold bg-terra px-6 py-3 lg:px-12">
        <div className="flex items-center gap-4">
          {/* Way back to the app; hidden in projector (full-screen) mode. */}
          {!fullscreen && (
            <Link
              to="/"
              aria-label="Voltar para o app"
              className="inline-flex min-h-11 min-w-11 items-center justify-center border-2 border-white hover:bg-white/15"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
          )}
          <p className="poster text-4xl lg:text-5xl">Vitrine Black</p>
        </div>
        <div className="flex items-center gap-4">
          <p className="label-caps flex items-center gap-2 text-base lg:text-lg">
            <span className="relative flex size-3">
              <span className="absolute inline-flex size-full animate-ping bg-gold opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex size-3 bg-gold" />
            </span>
            Ao vivo
          </p>
          {!fullscreen && (
            <button
              type="button"
              onClick={() => void document.documentElement.requestFullscreen?.()}
              className="label-caps inline-flex min-h-11 cursor-pointer items-center gap-2 border-2 border-white px-3 text-base hover:bg-white/15"
            >
              <Maximize className="size-5" aria-hidden="true" /> Tela cheia
            </button>
          )}
        </div>
      </header>

      <main className="grid flex-1 gap-8 px-6 py-8 lg:grid-cols-[1fr_minmax(20rem,28rem)] lg:gap-12 lg:px-12 lg:py-10">
        {/* Giant counter */}
        <section aria-labelledby="counter-title" className="flex flex-col justify-center">
          <p className="label-caps text-xl text-gold lg:text-2xl">{monthLabel(impact.month)}</p>

          <div className="relative">
            <h1 id="counter-title" aria-live="polite" className="poster text-[clamp(4.5rem,15vw,15rem)] text-gold">
              <AnimatedNumber value={impact.total_brl} format={(n) => brlWhole.format(Math.round(n))} />
            </h1>
            {bump && (
              <p
                key={bump.id}
                className="poster animate-stamp absolute -top-4 right-0 border-4 border-ink bg-white px-3 py-1 text-3xl text-ink [--stamp-rotate:4deg] lg:text-5xl"
              >
                +{formatBRL(bump.amount).replace(',00', '')}
              </p>
            )}
          </div>

          <p className="poster text-[clamp(1.75rem,4vw,3.75rem)]">
            {/* Non-breaking space keeps "este mês" together on the last line. */}
            circularam na {impact.name} este{' '}mês
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-4 lg:max-w-2xl">
            <div className="border-4 border-white p-4">
              <dt className="label-caps text-base lg:text-lg">Clientes</dt>
              <dd className="poster text-6xl lg:text-7xl">
                <AnimatedNumber value={impact.unique_customers} format={(n) => intFmt.format(Math.round(n))} />
              </dd>
            </div>
            <div className="border-4 border-white p-4">
              <dt className="label-caps text-base lg:text-lg">Barracas com vendas</dt>
              <dd className="poster text-6xl lg:text-7xl">
                <AnimatedNumber value={impact.active_businesses} format={(n) => intFmt.format(Math.round(n))} />
              </dd>
            </div>
          </dl>
        </section>

        {/* Ranking + QR */}
        <aside className="flex flex-col gap-8">
          <section aria-labelledby="ranking-title">
            <h2 id="ranking-title" className="label-caps border-b-4 border-gold pb-1 text-xl text-gold">
              Por categoria
            </h2>
            {byCategory.length === 0 ? (
              <p className="py-4 text-lg">As primeiras compras do mês aparecem aqui.</p>
            ) : (
              <ol className="flex flex-col gap-4 pt-4">
                {byCategory.map((c, i) => (
                  <li key={c.category} className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="label-caps flex items-center gap-2 text-lg">
                        <span className="poster w-6 text-2xl text-gold">{i + 1}</span>
                        <CategoryIcon category={c.category} className="size-5" />
                        {CATEGORY_LABELS[c.category]}
                      </span>
                      <span className="poster text-2xl">{brlWhole.format(c.total)}</span>
                    </div>
                    <div className="h-4 border-2 border-white">
                      <div
                        className="h-full bg-gold transition-[width] duration-700"
                        style={{ width: `${(c.total / maxCategory) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="flex items-center gap-4 border-4 border-gold bg-white p-4 text-ink">
            <QRCodeSVG value={appUrl} size={120} bgColor="#ffffff" fgColor="#1d1410" className="shrink-0" />
            <div>
              <p className="poster text-3xl">Compre preto.</p>
              <p className="text-lg">Aponte a câmera e conheça as barracas da feira.</p>
            </div>
          </section>
        </aside>
      </main>

      <footer className="px-6 pb-4 text-sm text-white/70 lg:px-12">
        Valores registrados por check-in na Vitrine Black. Cashback de demonstração, sem dinheiro real.
      </footer>
    </div>
  )
}
