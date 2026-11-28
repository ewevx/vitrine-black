import { ArrowLeft, Clock, MessageCircle, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import CategoryIcon from '@/components/CategoryIcon'
import CheckinDrawer from '@/components/CheckinDrawer'
import PriceTag from '@/components/PriceTag'
import SealBadge from '@/components/SealBadge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useBusiness } from '@/hooks/useBusiness'
import { formatDateTime } from '@/lib/format'
import { CATEGORY_LABELS } from '@/types'

/** Builds a wa.me link, adding Brazil's country code when missing. */
function whatsappUrl(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  const full = digits.startsWith('55') && digits.length > 11 ? digits : `55${digits}`
  return `https://wa.me/${full}`
}

/** Tela 2: stall details, services with prices, WhatsApp, check-in and reviews. */
export default function BusinessPage() {
  const { id = '' } = useParams()
  const { business, reviews, loading, error } = useBusiness(id)
  const [searchParams, setSearchParams] = useSearchParams()
  // Arrived through the stall's printed QR: open the check-in on the amount step.
  // Captured once, then the param is dropped so a reload doesn't reopen it.
  const [fromQr] = useState(() => searchParams.get('checkin') === '1')
  useEffect(() => {
    if (searchParams.has('checkin')) setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  if (loading) {
    return (
      <div className="flex flex-col gap-4" aria-label="Carregando barraca">
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-24 w-full" />
      </div>
    )
  }

  if (error || !business) {
    return (
      <div className="flex flex-col items-start gap-4">
        <h1 className="poster text-4xl">{error ?? 'Barraca não encontrada.'}</h1>
        <Button asChild variant="outline">
          <Link to="/">Voltar para a feira</Link>
        </Button>
      </div>
    )
  }

  return (
    <article className="flex flex-col gap-6">
      <Link to="/" className="label-caps -mb-2 inline-flex min-h-11 items-center gap-1 self-start text-base">
        <ArrowLeft className="size-5" aria-hidden="true" /> Feira
      </Link>

      {/* Photo strip (swipe). Stalls without photos get a category poster block instead. */}
      {business.photos.length > 0 ? (
        <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4">
          {business.photos.map((src, i) => (
            <img
              key={src}
              src={src}
              alt={`Foto ${i + 1} da barraca ${business.name}`}
              className="h-60 w-[85%] shrink-0 snap-center border-2 border-ink object-cover"
            />
          ))}
        </div>
      ) : (
        <div className="-mx-4 flex h-40 items-center justify-center border-y-4 border-ink bg-terra text-gold">
          <CategoryIcon category={business.category} className="size-20" strokeWidth={1.5} />
        </div>
      )}

      <header className="flex flex-col gap-2">
        <p className="label-caps text-base text-terra-dark">{CATEGORY_LABELS[business.category]}</p>
        <h1 className="poster text-6xl break-words">{business.name}</h1>
        <div>
          <SealBadge status={business.seal_status} size="lg" />
        </div>
        {business.description && <p className="text-lg">{business.description}</p>}
        {business.opening_hours && (
          <p className="flex items-center gap-2 text-base font-semibold">
            <Clock className="size-5 shrink-0" aria-hidden="true" />
            {business.opening_hours}
          </p>
        )}
      </header>

      <div className="flex flex-col gap-3">
        <CheckinDrawer businessId={business.id} businessName={business.name} openFromQr={fromQr} />
        {business.whatsapp && (
          <Button asChild variant="outline" size="lg">
            <a href={whatsappUrl(business.whatsapp)} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden="true" /> Chamar no WhatsApp
            </a>
          </Button>
        )}
      </div>

      {business.services.length > 0 && (
        <section aria-labelledby="services-title">
          <h2 id="services-title" className="label-caps border-b-4 border-ink pb-1 text-lg">
            O que tem na barraca
          </h2>
          <ul className="divide-y-2 divide-ink">
            {business.services.map((s) => (
              <li key={s.name} className="flex items-center justify-between gap-3 py-3">
                <span className="text-lg font-semibold">{s.name}</span>
                <PriceTag value={s.price} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="reviews-title">
        <h2 id="reviews-title" className="label-caps border-b-4 border-ink pb-1 text-lg">
          Quem comprou, diz
        </h2>
        {reviews.length === 0 ? (
          <p className="py-3 text-base text-muted-foreground">
            Ainda sem avaliações. Só quem fez check-in pode avaliar.
          </p>
        ) : (
          <ul className="divide-y-2 divide-ink">
            {reviews.map((r) => (
              <li key={r.id} className="flex flex-col gap-1 py-3">
                <div className="flex items-center gap-0.5" aria-label={`${r.rating} de 5 estrelas`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      aria-hidden="true"
                      className={i < r.rating ? 'size-5 fill-gold text-ink' : 'size-5 text-ink/30'}
                    />
                  ))}
                </div>
                {r.comment && <p className="text-base">{r.comment}</p>}
                <p className="text-sm text-muted-foreground">{formatDateTime(r.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}
