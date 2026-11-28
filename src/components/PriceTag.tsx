import { cn } from '@/lib/utils'
import { formatBRL } from '@/lib/format'

interface PriceTagProps {
  value: number | null
  /** Small caption above the price, e.g. "a partir de". */
  caption?: string
  size?: 'md' | 'lg'
  className?: string
}

/**
 * Yellow price board, like the hand-painted price signs at Recife street markets.
 * A null price reads "a combinar" (the AI never invents prices).
 */
export default function PriceTag({ value, caption, size = 'md', className }: PriceTagProps) {
  return (
    <div
      className={cn(
        'inline-flex -rotate-2 flex-col items-center border-2 border-ink bg-gold px-2.5 py-1 text-ink',
        className,
      )}
    >
      {caption && <span className="label-caps text-[0.7rem] leading-none">{caption}</span>}
      <span className={cn('poster whitespace-nowrap', size === 'lg' ? 'text-4xl' : 'text-2xl')}>
        {value === null ? 'A combinar' : formatBRL(value).replace(',00', '')}
      </span>
    </div>
  )
}
