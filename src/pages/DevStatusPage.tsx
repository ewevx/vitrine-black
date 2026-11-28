import { useEffect, useState } from 'react'
import { formatBRL } from '../lib/format'
import { isDemoMode, isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Business, NeighborhoodImpact } from '../types'

type Status =
  | { kind: 'loading' }
  | { kind: 'missing-env' }
  | { kind: 'error'; message: string }
  | { kind: 'ok'; businesses: Pick<Business, 'id' | 'name' | 'category'>[]; impact: NeighborhoodImpact | null }

/**
 * Phase 1 checkpoint: proves the app talks to Supabase and the seed is loaded.
 * Reads only public data (verified businesses + impact view) with the anon key.
 * Phase 2 replaces this page with MapPage.
 */
export default function DevStatusPage() {
  const [status, setStatus] = useState<Status>(
    isSupabaseConfigured ? { kind: 'loading' } : { kind: 'missing-env' },
  )

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false

    async function load() {
      const [biz, impact] = await Promise.all([
        supabase.from('businesses').select('id, name, category').order('name'),
        supabase.from('neighborhood_impact').select('*').order('month', { ascending: false }).limit(1),
      ])
      if (cancelled) return
      if (biz.error) {
        setStatus({ kind: 'error', message: biz.error.message })
        return
      }
      setStatus({
        kind: 'ok',
        businesses: biz.data ?? [],
        impact: (impact.data?.[0] as NeighborhoodImpact | undefined) ?? null,
      })
    }

    load().catch((err: unknown) => {
      if (!cancelled) setStatus({ kind: 'error', message: String(err) })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 p-6">
      <header className="rounded-2xl bg-terra p-5 text-white">
        <h1 className="text-3xl font-extrabold">Circula</h1>
        <p className="mt-1">Fase 1 · verificação da base</p>
      </header>

      {status.kind === 'loading' && <p className="text-lg">Conectando ao Supabase…</p>}

      {status.kind === 'missing-env' && (
        <section className="rounded-xl border-2 border-gold bg-sand p-4">
          <h2 className="text-xl font-bold">Falta configurar o .env</h2>
          <p className="mt-2">
            Copie <code>.env.example</code> para <code>.env</code> e preencha <code>VITE_SUPABASE_URL</code> e{' '}
            <code>VITE_SUPABASE_ANON_KEY</code>. Depois reinicie o <code>npm run dev</code>.
          </p>
        </section>
      )}

      {status.kind === 'error' && (
        <section className="rounded-xl border-2 border-terra bg-sand p-4">
          <h2 className="text-xl font-bold">Erro ao ler o banco</h2>
          <p className="mt-2 break-words">{status.message}</p>
          <p className="mt-2">Confira se a migration 001 e o seed foram executados.</p>
        </section>
      )}

      {status.kind === 'ok' && (
        <>
          <section className="rounded-xl bg-sand p-4">
            <h2 className="text-xl font-bold">Supabase conectado ✓</h2>
            <p className="mt-1">{status.businesses.length} barracas verificadas encontradas.</p>
            {status.impact && (
              <p className="mt-1">
                {formatBRL(Number(status.impact.total_brl))} circularam na {status.impact.name} este mês ·{' '}
                {status.impact.unique_customers} clientes
              </p>
            )}
          </section>
          <ul className="flex flex-col gap-2">
            {status.businesses.map((b) => (
              <li key={b.id} className="rounded-lg border border-ink/10 p-3">
                <span className="font-semibold">{b.name}</span>
                <span className="ml-2 text-sm opacity-70">{b.category}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <footer className="text-sm opacity-70">Modo demo: {isDemoMode ? 'ligado' : 'desligado'}</footer>
    </main>
  )
}
