import { ArrowRight } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import ChallengeProgress from '@/components/ChallengeProgress'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useBusinesses } from '@/hooks/useBusinesses'
import { useChallenge } from '@/hooks/useChallenge'
import { useSession } from '@/lib/auth'
import { currentMonthStart, formatBRL, formatDateTime, nextMonthStart } from '@/lib/format'

/** "R$ 15,00" -> "R$ 15" for big poster numbers. */
function shortBRL(value: number): string {
  return formatBRL(value).replace(',00', '')
}

/** Tela 3: challenge progress, demo cashback, personal impact and check-in history. */
export default function MyChallengePage() {
  const { session, loading: sessionLoading } = useSession()
  const { challenge, distinctCount, walletTotal, checkins, loading } = useChallenge()
  const { businesses } = useBusinesses()

  const names = useMemo(() => new Map(businesses.map((b) => [b.id, b.name])), [businesses])

  // Personal impact for the current month (same window as the challenge).
  const month = useMemo(() => {
    const start = currentMonthStart()
    const end = nextMonthStart(start)
    const list = checkins.filter((c) => c.checkin_date >= start && c.checkin_date < end)
    return {
      total: list.reduce((sum, c) => sum + c.amount_brl, 0),
      stalls: new Set(list.map((c) => c.business_id)).size,
    }
  }, [checkins])

  if (sessionLoading || loading) {
    return (
      <div className="flex flex-col gap-4" aria-label="Carregando desafio">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="poster text-5xl">Meu desafio</h1>
        <p className="border-2 border-ink bg-gold p-4 text-lg">
          Toque em <strong>Entrar</strong> no topo e escolha o <strong>Lucas</strong> para ver o desafio.
        </p>
      </div>
    )
  }

  if (!challenge) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="poster text-5xl">Meu desafio</h1>
        <p className="text-lg">Nenhum desafio ativo neste mês.</p>
      </div>
    )
  }

  const required = challenge.required_distinct_businesses
  const done = Math.min(distinctCount, required)
  const missing = required - done
  const complete = missing === 0
  const prize = shortBRL(challenge.cashback_brl)

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="progress-title" className="flex flex-col gap-3">
        <p className="label-caps text-sm text-terra-dark">
          Desafio do mês{challenge.sponsor_name ? ` · ${challenge.sponsor_name}` : ''}
        </p>
        <h1 id="progress-title" className="poster text-7xl">
          {done} de {required}
        </h1>
        <p className="label-caps text-lg">barracas diferentes este mês</p>
        <ChallengeProgress done={done} required={required} size="lg" />
      </section>

      {/* Cashback box: locked until the challenge is complete. */}
      {complete ? (
        <section
          aria-live="polite"
          className="animate-stamp -rotate-2 border-4 border-ink bg-gold p-5 text-center [--stamp-rotate:-2deg]"
        >
          <p className="label-caps text-base">Desafio completo!</p>
          <p className="poster mt-1 text-7xl">{shortBRL(walletTotal || challenge.cashback_brl)}</p>
          <p className="label-caps text-base">liberados na sua carteira</p>
          <p className="mt-2 text-base">Cashback de demonstração, sem dinheiro real.</p>
        </section>
      ) : (
        <section className="flex flex-col gap-3 border-4 border-dashed border-ink bg-white p-5">
          <p className="poster text-4xl">
            Falta {missing} barraca{missing > 1 ? 's' : ''} para {prize}
          </p>
          <p className="text-base">Cashback de demonstração, sem dinheiro real.</p>
          <Button asChild variant="gold" size="lg">
            <Link to="/">
              Escolher barraca <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </section>
      )}

      <section aria-labelledby="impact-title" className="-mx-4 border-y-4 border-ink bg-forest px-4 py-5 text-white">
        <h2 id="impact-title" className="label-caps text-base text-gold">
          Meu impacto este mês
        </h2>
        <p className="poster mt-1 text-6xl">{shortBRL(month.total)}</p>
        <p className="text-lg">
          circularam em {month.stalls} barraca{month.stalls === 1 ? '' : 's'} negra{month.stalls === 1 ? '' : 's'} da
          Feira da Aurora.
        </p>
      </section>

      <section aria-labelledby="history-title">
        <h2 id="history-title" className="label-caps border-b-4 border-ink pb-1 text-lg">
          Meus check-ins
        </h2>
        {checkins.length === 0 ? (
          <p className="py-3 text-base">Nenhum check-in ainda. Compre numa barraca e toque em “Fiz check-in”.</p>
        ) : (
          <ul className="divide-y-2 divide-ink">
            {checkins.map((c) => (
              <li key={c.id}>
                <Link
                  to={`/negocio/${c.business_id}`}
                  className="flex min-h-16 items-center justify-between gap-3 py-3 hover:bg-muted"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="poster truncate text-2xl">{names.get(c.business_id) ?? 'Barraca'}</span>
                    <span className="text-sm text-muted-foreground">{formatDateTime(c.created_at)}</span>
                  </span>
                  <span className="poster shrink-0 text-2xl">{formatBRL(c.amount_brl)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
