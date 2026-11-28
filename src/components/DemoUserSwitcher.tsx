import type { Session } from '@supabase/supabase-js'
import { LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { signInDemo, signInVisitor, signOut as authSignOut, useSession } from '@/lib/auth'
import { isSupabaseConfigured } from '@/lib/supabase'
import { cn } from '@/lib/utils'

/** Demo accounts created by supabase/seed.sql. */
const DEMO_USERS = [
  { email: 'lucas@demo.test', name: 'Lucas', role: 'Visitante da feira · faz o desafio' },
  { email: 'cida@demo.test', name: 'Cida', role: 'Expositora · Tranças da Cida' },
  { email: 'kaue@demo.test', name: 'Kauê', role: 'Expositor · Kauê Estampas' },
] as const

function displayName(session: Session | null): string | null {
  if (session?.user.is_anonymous) return 'Você'
  const email = session?.user.email
  if (!email) return null
  return DEMO_USERS.find((u) => u.email === email)?.name ?? email
}

/**
 * Header chip + bottom sheet to switch between the demo users during the pitch.
 * Session state comes from the shared useSession hook (src/lib/auth.ts, back-end).
 */
export default function DemoUserSwitcher() {
  const { session } = useSession()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<string | null>(null)

  async function signInAs(email: string, name: string) {
    setPending(email)
    const result = await signInDemo(email)
    setPending(null)
    if (!result.ok) {
      toast.error('Não foi possível entrar. Confira se o seed foi executado no Supabase.')
      return
    }
    toast.success(`Você entrou como ${name}`)
    setOpen(false)
  }

  async function enterAsVisitor() {
    setPending('visitor')
    const result = await signInVisitor()
    setPending(null)
    if (!result.ok) {
      toast.error('Não foi possível entrar como visitante agora. Use o Lucas.')
      return
    }
    toast.success('Pronto! Você começa o desafio do zero.')
    setOpen(false)
  }

  async function signOut() {
    setPending('signout')
    await authSignOut()
    setPending(null)
    setOpen(false)
  }

  const name = displayName(session)

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="sm" className="mb-1 border-white text-white hover:bg-white/15 hover:text-white">
          <UserRound aria-hidden="true" />
          {name ?? 'Entrar'}
        </Button>
      </DrawerTrigger>

      <DrawerContent>
        <div className="mx-auto w-full max-w-md">
          <DrawerHeader className="text-left">
            <DrawerTitle className="poster text-4xl">Entrar na demonstração</DrawerTitle>
            <DrawerDescription className="text-base">
              {isSupabaseConfigured
                ? 'Escolha quem você quer ser nesta demonstração.'
                : 'Falta configurar o .env com a URL e a chave do Supabase.'}
            </DrawerDescription>
          </DrawerHeader>

          {isSupabaseConfigured && (
            <div className="px-4 pb-2">
              <Button
                size="lg"
                className="w-full"
                onClick={enterAsVisitor}
                disabled={pending !== null || Boolean(session?.user.is_anonymous)}
              >
                {pending === 'visitor' ? 'Entrando…' : 'Quero testar: entrar como visitante'}
              </Button>
              <p className="mt-1 text-sm">Sua própria conta temporária, sem e-mail e sem senha.</p>
              <p className="label-caps mt-4 text-sm">Ou use um perfil da demonstração:</p>
            </div>
          )}

          {isSupabaseConfigured && (
            <ul className="flex flex-col gap-2 px-4">
              {DEMO_USERS.map((u) => {
                const current = session?.user.email === u.email
                return (
                  <li key={u.email}>
                    <button
                      type="button"
                      onClick={() => signInAs(u.email, u.name)}
                      disabled={pending !== null || current}
                      aria-current={current || undefined}
                      className={cn(
                        'flex min-h-16 w-full cursor-pointer flex-col items-start justify-center border-2 px-4 py-2 text-left disabled:cursor-default',
                        current ? 'border-ink bg-ink text-gold' : 'border-ink bg-white hover:bg-muted',
                      )}
                    >
                      <span className="poster text-2xl">
                        {u.name}
                        {current && <span className="label-caps ml-2 text-sm">(você)</span>}
                        {pending === u.email && <span className="ml-2 text-sm font-semibold">entrando…</span>}
                      </span>
                      <span className="text-sm">{u.role}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <DrawerFooter>
            {session && (
              <Button variant="ghost" onClick={signOut} disabled={pending !== null}>
                <LogOut aria-hidden="true" />
                Sair
              </Button>
            )}
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
