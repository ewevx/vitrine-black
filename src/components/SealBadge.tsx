import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { cn } from '@/lib/utils'
import type { SealStatus } from '@/types'

interface SealBadgeProps {
  status: SealStatus
  /** "lg" on the stall page, "md" on cards. */
  size?: 'md' | 'lg'
}

// TODO copy: move these texts to src/lib/copy.ts once Pessoa C publishes it.
const TEXT = {
  verifiedLabel: 'Negócio Negro',
  pendingLabel: 'Selo em validação',
  title: 'O que é o selo?',
  body: 'O selo mostra que esta barraca é de um empreendedor negro. Ele é autodeclarado, com consentimento, e confirmado por 2 barracas que já têm o selo.',
  pendingBody: 'Esta barraca pediu o selo e aguarda a confirmação de 2 barracas da comunidade.',
  note: 'O selo é do negócio, nunca da pessoa. Nenhum dado racial é mostrado em perfis.',
}

/**
 * "Negócio Negro" seal, drawn as an ink stamp. Tapping it opens a bottom sheet
 * that explains the seal in two lines (fix from the simulated usability test).
 * It renders a real <button>, so cards must not wrap it in another link/button.
 */
export default function SealBadge({ status, size = 'md' }: SealBadgeProps) {
  const verified = status === 'verified'
  const label = verified ? TEXT.verifiedLabel : TEXT.pendingLabel

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          aria-label={`${label}. Toque para saber o que é o selo.`}
          className={cn(
            'label-caps relative z-10 inline-flex cursor-pointer items-center gap-2 border-2 border-ink whitespace-nowrap',
            size === 'lg' ? 'min-h-11 px-3 text-base' : 'min-h-9 px-2.5 text-sm',
            verified ? 'bg-ink text-gold' : 'border-dashed bg-transparent text-ink',
          )}
        >
          {/* Solid square = verified; hollow square = waiting for community validation. */}
          <span
            aria-hidden="true"
            className={cn('size-2.5 shrink-0', verified ? 'bg-gold' : 'border-2 border-ink')}
          />
          {label}
        </button>
      </DrawerTrigger>

      <DrawerContent>
        <div className="mx-auto w-full max-w-md">
          <DrawerHeader className="text-left">
            <DrawerTitle className="poster text-4xl">{TEXT.title}</DrawerTitle>
            <DrawerDescription className="mt-2 text-lg text-foreground">
              {verified ? TEXT.body : TEXT.pendingBody}
            </DrawerDescription>
            <p className="mt-2 text-base text-muted-foreground">{TEXT.note}</p>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button size="lg">Entendi</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
