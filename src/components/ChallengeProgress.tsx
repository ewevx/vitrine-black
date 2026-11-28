import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChallengeProgressProps {
  done: number
  required: number
  /** "md" in the home banner, "lg" on the Meu desafio screen. */
  size?: 'md' | 'lg'
  className?: string
}

/**
 * Challenge progress as a row of stamps, like a loyalty card:
 * one square per stall, filled (and "stamped") once visited.
 */
export default function ChallengeProgress({ done, required, size = 'md', className }: ChallengeProgressProps) {
  const filled = Math.min(done, required)
  const lg = size === 'lg'

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={required}
      aria-valuenow={filled}
      aria-label={`${filled} de ${required} barracas visitadas`}
      className={cn('flex gap-2', className)}
    >
      {Array.from({ length: required }, (_, i) => {
        const on = i < filled
        return (
          <div
            key={i}
            className={cn(
              'flex flex-1 items-center justify-center border-ink',
              lg ? 'h-20 border-4' : 'h-11 border-2',
              on ? 'bg-forest text-gold' : 'border-dashed bg-white/70 text-ink/40',
            )}
          >
            {on ? (
              <Check
                aria-hidden="true"
                strokeWidth={3.5}
                className={cn('animate-stamp', lg ? 'size-12' : 'size-7')}
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ) : (
              <span className={cn('poster', lg ? 'text-4xl' : 'text-xl')}>{i + 1}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
