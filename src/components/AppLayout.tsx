import { Link, Outlet } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import BottomNav from './BottomNav'
import DemoUserSwitcher from './DemoUserSwitcher'

/**
 * Shell for the mobile app screens: poster-style brand band, page content and bottom nav.
 * The public impact screen (telão) is rendered outside this layout.
 */
export default function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b-4 border-ink bg-terra text-white">
        <div className="mx-auto flex max-w-md items-end justify-between gap-3 px-4 pt-3 pb-2">
          <Link to="/" className="flex flex-col">
            {/* One line even on 360px phones, next to the Entrar button. */}
            <span className="poster text-3xl whitespace-nowrap min-[400px]:text-4xl">Vitrine Black</span>
            <span className="label-caps text-sm text-gold">Feira da Aurora · Recife</span>
          </Link>
          <DemoUserSwitcher />
        </div>
      </header>

      {/* pb-24 keeps content clear of the fixed bottom nav. */}
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-4 pb-24">
        <Outlet />
      </main>

      <BottomNav />
      <Toaster />
    </div>
  )
}
