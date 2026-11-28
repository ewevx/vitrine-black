import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Progress } from '@/components/ui/progress'
import { useChallenge } from '@/hooks/useChallenge'
import { formatBRL } from '@/lib/format'

/** Gold poster strip with the month's challenge and the user's progress. */
export default function ChallengeBanner() {
  const { challenge, distinctCount, loading } = useChallenge()
  if (loading || !challenge) return null

  const required = challenge.required_distinct_businesses
  const done = Math.min(distinctCount, required)
  const missing = required - done
  const prize = formatBRL(challenge.cashback_brl).replace(',00', '')

  return (
    <section aria-labelledby="challenge-title" className="-mx-4 border-b-4 border-ink bg-gold px-4 py-4 text-ink">
      <p className="label-caps text-sm">
        Desafio do mês{challenge.sponsor_name ? ` · ${challenge.sponsor_name}` : ''}
      </p>
      <h2 id="challenge-title" className="poster mt-1 text-4xl">
        {required} barracas = {prize}
      </h2>
      <div className="mt-3">
        <Progress value={(done / required) * 100} aria-label={`${done} de ${required} barracas`} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="label-caps text-base">
          {missing > 0 ? `${done} de ${required} · falta ${missing}` : 'Desafio completo!'}
        </p>
        <Link
          to="/meu-desafio"
          className="label-caps inline-flex min-h-11 items-center gap-1 text-base underline underline-offset-4"
        >
          Ver <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
      <p className="mt-1 text-base">Cashback de demonstração, sem dinheiro real.</p>
    </section>
  )
}
