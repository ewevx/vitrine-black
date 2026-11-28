import { Checkbox } from '@/components/ui/checkbox'

interface ConsentCheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
}

/**
 * LGPD consent for the "Negócio Negro" seal (racial origin is sensitive data, art. 5º, II).
 * Unchecked by default; one-line summary plus "ler mais".
 */
export default function ConsentCheckbox({ checked, onChange }: ConsentCheckboxProps) {
  return (
    <div className="flex flex-col gap-2 border-2 border-ink bg-white p-4">
      <div className="flex items-start gap-3">
        <Checkbox
          id="lgpd-consent"
          checked={checked}
          onCheckedChange={(v) => onChange(v === true)}
          className="mt-0.5 size-7 rounded-none border-2 border-ink data-checked:border-ink data-checked:bg-forest [&_svg]:size-5!"
        />
        <label htmlFor="lgpd-consent" className="cursor-pointer text-base leading-snug">
          <strong>Autorizo</strong> a Vitrine Black a mostrar o selo <strong>Negócio Negro</strong> na minha barraca.
        </label>
      </div>
      <details className="ml-10 text-base">
        <summary className="label-caps min-h-11 cursor-pointer content-center text-sm underline underline-offset-4">
          Ler mais
        </summary>
        <div className="mt-1 flex flex-col gap-2 text-muted-foreground">
          <p>
            O selo é autodeclarado e fica no <strong>negócio</strong>, nunca no seu perfil. Ele só aparece depois que 2
            barracas que já têm o selo confirmam.
          </p>
          <p>
            Usamos essa informação só para mostrar o selo e contar o impacto da feira. Você pode retirar o selo e pedir a
            exclusão dos dados quando quiser, no painel.
          </p>
          <p>Sem marcar, sua vitrine é publicada do mesmo jeito, mas sem pedir o selo.</p>
        </div>
      </details>
    </div>
  )
}
