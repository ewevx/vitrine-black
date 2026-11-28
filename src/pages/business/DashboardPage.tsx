import { ArrowRight, Maximize, Mic, Printer, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SealBadge from '@/components/SealBadge'
import StallQrPoster from '@/components/StallQrPoster'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useOwnerDashboard } from '@/hooks/useOwnerDashboard'
import { useSession } from '@/lib/auth'
import { formatBRL } from '@/lib/format'

/** Tela 5: owner dashboard with this month's numbers and the printable check-in QR. */
export default function DashboardPage() {
  const { session } = useSession()
  const { business, checkinsCount, newCustomers, totalBrl, loading } = useOwnerDashboard()
  const [qrOpen, setQrOpen] = useState(false)

  // Esc closes the full-screen QR.
  useEffect(() => {
    if (!qrOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setQrOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [qrOpen])

  if (loading) {
    return (
      <div className="flex flex-col gap-4" aria-label="Carregando painel">
        <Skeleton className="h-14 w-2/3" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="poster text-5xl">Painel do expositor</h1>
        <p className="border-2 border-ink bg-gold p-4 text-lg">
          Toque em <strong>Entrar</strong> no topo e escolha a <strong>Cida</strong> ou o <strong>Kauê</strong>.
        </p>
      </div>
    )
  }

  if (!business) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="poster text-5xl">Você ainda não tem vitrine</h1>
        <p className="text-lg">Grave um áudio de 1 minuto e a gente monta a página da sua barraca.</p>
        <Button asChild size="lg">
          <Link to="/empreendedor/criar">
            <Mic aria-hidden="true" /> Criar minha vitrine
          </Link>
        </Button>
      </div>
    )
  }

  const stats = [
    { label: 'Check-ins este mês', value: String(checkinsCount) },
    { label: 'Clientes novos', value: String(newCustomers) },
  ]

  return (
    <>
      {/* Screen view (hidden when printing). */}
      <div className="flex flex-col gap-6 print:hidden">
        <header className="flex flex-col gap-2">
          <p className="label-caps text-base text-terra-dark">Painel do expositor</p>
          <h1 className="poster text-5xl break-words">{business.name}</h1>
          <div>
            <SealBadge status={business.seal_status} size="lg" />
          </div>
        </header>

        <section aria-label="Números do mês" className="flex flex-col gap-3">
          <div className="-mx-4 border-y-4 border-ink bg-forest px-4 py-4 text-white">
            <p className="label-caps text-base text-gold">Recebido via Vitrine Black este mês</p>
            <p className="poster text-6xl">{formatBRL(totalBrl).replace(',00', '')}</p>
          </div>
          <dl className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="border-2 border-ink bg-white p-3">
                <dt className="label-caps text-sm">{s.label}</dt>
                <dd className="poster text-5xl">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-muted-foreground">
            Use esses números em editais e para falar com patrocinadores.
          </p>
        </section>

        <section aria-labelledby="qr-title" className="flex flex-col gap-3">
          <h2 id="qr-title" className="label-caps border-b-4 border-ink pb-1 text-lg">
            Seu QR de check-in
          </h2>
          <StallQrPoster businessId={business.id} businessName={business.name} />
          <Button size="lg" onClick={() => setQrOpen(true)}>
            <Maximize aria-hidden="true" /> Mostrar QR em tela cheia
          </Button>
          <Button variant="outline" size="lg" onClick={() => window.print()}>
            <Printer aria-hidden="true" /> Imprimir QR
          </Button>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="label-caps border-b-4 border-ink pb-1 text-lg">Sua vitrine</h2>
          <Button asChild variant="outline">
            <Link to={`/negocio/${business.id}`}>
              Ver minha vitrine <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/empreendedor/criar">
              <Mic aria-hidden="true" /> Atualizar por voz
            </Link>
          </Button>
        </section>

        {/* TODO(back-end): withdrawSeal()/deleteMyData() in src/lib to wire this (LGPD, CLAUDE.md §9). */}
        <section className="border-2 border-dashed border-ink p-4 text-base">
          <p className="label-caps text-sm">Seus dados</p>
          <p className="mt-1">
            O selo é do negócio e você pode retirá-lo e pedir a exclusão dos dados quando quiser.
          </p>
        </section>
      </div>

      {/* Full-screen QR to show from the phone at the stall. */}
      {qrOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="QR de check-in em tela cheia"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-white p-4 print:hidden"
        >
          <StallQrPoster businessId={business.id} businessName={business.name} variant="full" className="w-full max-w-lg" />
          <p className="text-base text-muted-foreground">Aumente o brilho da tela para ler mais rápido.</p>
          <Button variant="outline" size="lg" onClick={() => setQrOpen(false)} autoFocus>
            <X aria-hidden="true" /> Fechar
          </Button>
        </div>
      )}

      {/* Printed sign: the only thing on paper. */}
      <div className="print-only hidden">
        <StallQrPoster businessId={business.id} businessName={business.name} variant="full" />
      </div>
    </>
  )
}
