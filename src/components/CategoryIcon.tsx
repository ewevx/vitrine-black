import { Music, Shirt, Sparkles, Store, UtensilsCrossed, Wrench, type LucideProps } from 'lucide-react'
import type { Category } from '../types'

interface CategoryIconProps extends LucideProps {
  category: Category
}

/** Icon that represents a stall category (used in cards, chips and map markers). */
export default function CategoryIcon({ category, ...rest }: CategoryIconProps) {
  switch (category) {
    case 'beleza':
      return <Sparkles aria-hidden="true" {...rest} />
    case 'comida':
      return <UtensilsCrossed aria-hidden="true" {...rest} />
    case 'moda':
      return <Shirt aria-hidden="true" {...rest} />
    case 'servicos':
      return <Wrench aria-hidden="true" {...rest} />
    case 'cultura':
      return <Music aria-hidden="true" {...rest} />
    default:
      return <Store aria-hidden="true" {...rest} />
  }
}
