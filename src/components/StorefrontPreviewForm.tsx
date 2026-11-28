import { Plus, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { CATEGORY_LABELS, type Category, type Service, type StorefrontDraft } from '@/types'
import CategoryIcon from './CategoryIcon'

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]
const DESCRIPTION_MAX = 280
const fieldClass = 'h-12 border-2 border-ink bg-white text-lg'

interface FieldProps {
  id: string
  label: string
  /** True when the AI left this empty (it never invents prices, phones or hours). */
  missing?: boolean
  children: ReactNode
}

/** Labeled field with the "confira antes de publicar" reminder from the usability test. */
function Field({ id, label, missing, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="label-caps text-base">
        {label}
      </label>
      {children}
      <p className={cn('text-sm', missing ? 'font-semibold text-terra-dark' : 'text-muted-foreground')}>
        {missing ? 'Não entendemos essa parte do áudio. Preencha aqui.' : 'Confira antes de publicar.'}
      </p>
    </div>
  )
}

/** "45" / "45,50" -> 45 / 45.5; empty -> null ("a combinar"). */
function parsePrice(text: string): number | null {
  const n = Number(text.replace(/[^\d,.]/g, '').replace(',', '.'))
  return text.trim() && Number.isFinite(n) ? n : null
}

interface StorefrontPreviewFormProps {
  draft: StorefrontDraft
  onChange: (draft: StorefrontDraft) => void
}

/** Editable preview of the storefront the AI generated from the owner's voice. */
export default function StorefrontPreviewForm({ draft, onChange }: StorefrontPreviewFormProps) {
  const set = (patch: Partial<StorefrontDraft>) => onChange({ ...draft, ...patch })
  const setService = (i: number, patch: Partial<Service>) =>
    set({ services: draft.services.map((s, j) => (j === i ? { ...s, ...patch } : s)) })

  return (
    <div className="flex flex-col gap-6">
      <Field id="sf-name" label="Nome da barraca" missing={!draft.name}>
        <Input
          id="sf-name"
          value={draft.name ?? ''}
          onChange={(e) => set({ name: e.target.value })}
          className={cn(fieldClass, 'poster text-2xl')}
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <p className="label-caps text-base" id="sf-category-label">
          Tipo de barraca
        </p>
        <div role="radiogroup" aria-labelledby="sf-category-label" className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const active = draft.category === c
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set({ category: c })}
                className={cn(
                  'label-caps inline-flex min-h-11 cursor-pointer items-center gap-1.5 border-2 border-ink px-3 text-base',
                  active ? 'bg-ink text-gold' : 'bg-white hover:bg-muted',
                )}
              >
                <CategoryIcon category={c} className="size-4" />
                {CATEGORY_LABELS[c]}
              </button>
            )
          })}
        </div>
        {!draft.category && <p className="text-sm font-semibold text-terra-dark">Escolha um tipo.</p>}
      </div>

      <Field id="sf-description" label="Descrição" missing={!draft.description}>
        <Textarea
          id="sf-description"
          value={draft.description ?? ''}
          maxLength={DESCRIPTION_MAX}
          rows={4}
          onChange={(e) => set({ description: e.target.value })}
          className="border-2 border-ink bg-white text-lg"
        />
        <p className="self-end text-sm text-muted-foreground">
          {(draft.description ?? '').length}/{DESCRIPTION_MAX}
        </p>
      </Field>

      <div className="flex flex-col gap-2">
        <p className="label-caps text-base">O que você vende e por quanto</p>
        {draft.services.length === 0 && (
          <p className="text-sm font-semibold text-terra-dark">Nenhum produto entendido. Adicione abaixo.</p>
        )}
        <ul className="flex flex-col gap-2">
          {draft.services.map((s, i) => (
            <li key={i} className="flex items-center gap-2">
              <Input
                aria-label={`Produto ${i + 1}`}
                value={s.name}
                onChange={(e) => setService(i, { name: e.target.value })}
                className={cn(fieldClass, 'min-w-0 flex-1')}
              />
              <div className="relative w-28 shrink-0">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base font-semibold">
                  R$
                </span>
                <Input
                  aria-label={`Preço do produto ${i + 1}`}
                  inputMode="decimal"
                  placeholder="a combinar"
                  value={s.price === null ? '' : String(s.price).replace('.', ',')}
                  onChange={(e) => setService(i, { price: parsePrice(e.target.value) })}
                  className={cn(fieldClass, 'pl-10')}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Tirar o produto ${i + 1}`}
                onClick={() => set({ services: draft.services.filter((_, j) => j !== i) })}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
        <Button variant="outline" onClick={() => set({ services: [...draft.services, { name: '', price: null }] })}>
          <Plus aria-hidden="true" /> Adicionar produto
        </Button>
        <p className="text-sm text-muted-foreground">Preço vazio aparece como “a combinar”. Confira antes de publicar.</p>
      </div>

      <Field id="sf-hours" label="Dias e horários na feira" missing={!draft.opening_hours}>
        <Input
          id="sf-hours"
          value={draft.opening_hours ?? ''}
          placeholder="Ex.: Sáb e dom, 15h às 21h"
          onChange={(e) => set({ opening_hours: e.target.value })}
          className={fieldClass}
        />
      </Field>

      <Field id="sf-whatsapp" label="WhatsApp (com DDD)" missing={!draft.whatsapp}>
        <Input
          id="sf-whatsapp"
          type="tel"
          inputMode="tel"
          value={draft.whatsapp ?? ''}
          placeholder="Ex.: 81 99999-9999"
          onChange={(e) => set({ whatsapp: e.target.value })}
          className={fieldClass}
        />
      </Field>
    </div>
  )
}
