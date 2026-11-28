import { Link } from 'react-router-dom'
import { CATEGORY_LABELS, type Business } from '@/types'
import PriceTag from './PriceTag'
import SealBadge from './SealBadge'

interface BusinessCardProps {
  business: Business
}

/** Lowest known service price, used for "a partir de R$ X". */
function lowestPrice(business: Business): number | null {
  const prices = business.services.map((s) => s.price).filter((p): p is number => typeof p === 'number')
  return prices.length ? Math.min(...prices) : null
}

/**
 * Stall row for the market list, styled like a printed market sign:
 * big condensed name, small caps category, yellow price board.
 * Meant to be stacked inside a list with ink dividers (see MapPage).
 * The whole row is clickable through a "stretched" link on the name,
 * so the SealBadge button inside stays valid HTML.
 */
export default function BusinessCard({ business }: BusinessCardProps) {
  const photo = business.photos[0]
  const price = lowestPrice(business)

  return (
    <article className="relative flex gap-3 py-4 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-gold">
      {photo && (
        <img
          src={photo}
          alt={`Foto da barraca ${business.name}`}
          className="size-24 shrink-0 border-2 border-ink object-cover"
          loading="lazy"
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="label-caps text-sm text-terra-dark">{CATEGORY_LABELS[business.category]}</p>
        <h3 className="poster text-3xl">
          <Link to={`/negocio/${business.id}`} className="outline-none after:absolute after:inset-0 after:content-['']">
            {business.name}
          </Link>
        </h3>
        {business.description && <p className="line-clamp-2 text-base text-ink/85">{business.description}</p>}
        <div>
          <SealBadge status={business.seal_status} />
        </div>
      </div>

      {price !== null && <PriceTag value={price} caption="a partir de" className="self-start" />}
    </article>
  )
}
