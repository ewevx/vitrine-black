import { useState } from 'react'
import BusinessCard from '@/components/BusinessCard'
import CategoryFilter from '@/components/CategoryFilter'
import ChallengeBanner from '@/components/ChallengeBanner'
import FairMap from '@/components/FairMap'
import ImpactStrip from '@/components/ImpactStrip'
import { Skeleton } from '@/components/ui/skeleton'
import { useBusinesses } from '@/hooks/useBusinesses'
import { CATEGORY_LABELS, type Category } from '@/types'

/** Tela 1: challenge banner, fair map, category filter and the stall list. */
export default function MapPage() {
  const [category, setCategory] = useState<Category | undefined>()
  const { businesses, loading, error } = useBusinesses(category)

  return (
    <div className="-mt-4 flex flex-col gap-5">
      <ChallengeBanner />
      <div>
        <FairMap businesses={businesses} />
        <ImpactStrip />
      </div>

      <section aria-labelledby="list-title" className="flex flex-col gap-3">
        <h1 id="list-title" className="poster text-5xl">
          Compre <span className="text-terra">preto.</span>
        </h1>
        <CategoryFilter value={category} onChange={setCategory} />

        <h2 className="label-caps border-b-4 border-ink pb-1 text-lg">
          {category ? CATEGORY_LABELS[category] : 'Todas as barracas'}
          {!loading && !error && ` · ${businesses.length}`}
        </h2>

        {loading && (
          <div className="flex flex-col gap-3" aria-label="Carregando barracas">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        )}

        {error && <p className="border-2 border-destructive bg-white p-3 text-base text-destructive">{error}</p>}

        {!loading && !error && businesses.length === 0 && (
          <p className="text-lg">Nenhuma barraca nesta categoria ainda.</p>
        )}

        {!loading && !error && businesses.length > 0 && (
          <div className="divide-y-2 divide-ink">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
