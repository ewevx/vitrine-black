import { MapPinned, Store, Trophy } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

const ITEMS = [
  { to: '/', label: 'Feira', Icon: MapPinned, end: true },
  { to: '/meu-desafio', label: 'Desafio', Icon: Trophy, end: false },
  { to: '/empreendedor/painel', label: 'Expositor', Icon: Store, end: false },
] as const

/**
 * Fixed bottom navigation. The active tab is a solid ink block
 * (not only a color change), readable in direct sunlight.
 */
export default function BottomNav() {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t-4 border-ink bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-md divide-x-2 divide-ink">
        {ITEMS.map(({ to, label, Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'label-caps flex min-h-16 flex-col items-center justify-center gap-1 text-sm',
                  isActive ? 'bg-ink text-gold' : 'text-ink hover:bg-muted',
                )
              }
            >
              <Icon className="size-6" aria-hidden="true" strokeWidth={2.5} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
