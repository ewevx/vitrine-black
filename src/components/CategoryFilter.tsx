import { cn } from '@/lib/utils'
import { CATEGORY_LABELS, type Category } from '@/types'
import CategoryIcon from './CategoryIcon'

interface CategoryFilterProps {
  value: Category | undefined
  onChange: (next: Category | undefined) => void
}

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

function chipClass(active: boolean) {
  return cn(
    'label-caps inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 border-2 border-ink px-3 text-base',
    active ? 'bg-ink text-gold' : 'bg-white text-ink hover:bg-muted',
  )
}

/** Horizontally scrollable category chips; "Tudo" clears the filter. */
export default function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <div role="group" aria-label="Filtrar por categoria" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      <button
        type="button"
        aria-pressed={value === undefined}
        className={chipClass(value === undefined)}
        onClick={() => onChange(undefined)}
      >
        Tudo
      </button>
      {CATEGORIES.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={value === c}
          className={chipClass(value === c)}
          onClick={() => onChange(value === c ? undefined : c)}
        >
          <CategoryIcon category={c} className="size-4" />
          {CATEGORY_LABELS[c]}
        </button>
      ))}
    </div>
  )
}
