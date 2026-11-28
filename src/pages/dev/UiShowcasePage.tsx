import { useState } from 'react'
import { toast } from 'sonner'
import BusinessCard from '@/components/BusinessCard'
import PriceTag from '@/components/PriceTag'
import SealBadge from '@/components/SealBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import type { Business } from '@/types'

/** Sample stalls used only to preview components. */
const SAMPLE: Business = {
  id: 'sample',
  owner_id: null,
  neighborhood_id: 'sample',
  name: 'Tranças da Cida',
  category: 'beleza',
  description: 'Turbantes, brincos e tranças feitos à mão na Rua da Aurora.',
  services: [
    { name: 'Turbante', price: 45 },
    { name: 'Box braids', price: 180 },
  ],
  opening_hours: 'Sáb e Dom, 9h às 17h',
  whatsapp: '81999999999',
  photos: [],
  lat: -8.06,
  lng: -34.88,
  seal_status: 'verified',
  lgpd_consent_at: null,
  created_at: new Date().toISOString(),
}
const SAMPLE_2: Business = {
  ...SAMPLE,
  id: 'sample-2',
  name: 'Kauê Estampas',
  category: 'moda',
  description: 'Camisetas e ecobags com temas afro-pernambucanos.',
  services: [{ name: 'Camiseta', price: 60 }],
  seal_status: 'pending',
}

/** Dev-only page (/dev/ui) to check the "Cartaz de feira" theme on a phone. */
export default function UiShowcasePage() {
  const [step, setStep] = useState(2)

  return (
    <div className="flex flex-col gap-8">
      <h1 className="poster text-6xl">
        Compre
        <br />
        <span className="text-terra">preto.</span>
      </h1>

      {/* Challenge banner as a color-blocked poster strip. */}
      <section className="-mx-4 border-y-4 border-ink bg-gold px-4 py-4">
        <p className="label-caps text-sm">Desafio de novembro · Banco Raiz</p>
        <p className="poster mt-1 text-4xl">3 barracas = R$ 15</p>
        <div className="mt-3">
          <Progress value={(step / 3) * 100} aria-label="Progresso do desafio" />
        </div>
        <p className="label-caps mt-2 text-base">
          {step} de 3 barracas · cashback de demonstração
        </p>
        <Button variant="outline" className="mt-3" onClick={() => setStep((s) => (s >= 3 ? 0 : s + 1))}>
          Avançar
        </Button>
      </section>

      <section>
        <h2 className="label-caps border-b-4 border-ink pb-1 text-lg">Barracas</h2>
        <div className="divide-y-2 divide-ink">
          <BusinessCard business={SAMPLE} />
          <BusinessCard business={SAMPLE_2} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="label-caps border-b-4 border-ink pb-1 text-lg">Botões</h2>
        <Button size="lg">Fiz check-in</Button>
        <Button variant="outline">Chamar no WhatsApp</Button>
        <Button variant="gold">Ver meu desafio</Button>
        <Button variant="ghost" onClick={() => toast.success('2 de 3! Falta 1 barraca para R$ 15')}>
          Testar aviso
        </Button>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="label-caps border-b-4 border-ink pb-1 text-lg">Etiquetas</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Beleza</Badge>
          <Badge variant="forest">Concluído</Badge>
          <Badge variant="outline">Moda</Badge>
          <SealBadge status="verified" />
          <SealBadge status="pending" />
        </div>
        <div className="flex gap-4">
          <PriceTag value={45} />
          <PriceTag value={180} caption="box braids" size="lg" />
          <PriceTag value={null} />
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="label-caps border-b-4 border-ink pb-1 text-lg">Carregando</h2>
        <Skeleton className="h-28 w-full" />
      </section>
    </div>
  )
}
