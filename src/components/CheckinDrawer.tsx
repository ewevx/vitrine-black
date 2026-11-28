import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSession } from '@/lib/auth'
import { createCheckin } from '@/lib/checkins'
import { formatBRL } from '@/lib/format'
import { cn } from '@/lib/utils'

const QUICK_AMOUNTS = [10, 20, 30, 50]

interface CheckinDrawerProps {
  businessId: string
  businessName: string
}

/**
 * "Fiz check-in" flow: pick the amount spent (quick buttons or another value) and confirm.
 * TODO(bloco 3): open QrScanner first and only then ask for the amount.
 */
export default function CheckinDrawer({ businessId, businessName }: CheckinDrawerProps) {
  const navigate = useNavigate()
  const { session } = useSession()
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState<number | null>(null)
  const [other, setOther] = useState('')
  const [saving, setSaving] = useState(false)

  const otherValue = Number(other.replace(',', '.'))
  const value = other ? otherValue : amount
  const valid = value !== null && Number.isFinite(value) && value > 0

  function reset() {
    setAmount(null)
    setOther('')
  }

  async function confirm() {
    if (!valid || value === null) return
    setSaving(true)
    const result = await createCheckin(businessId, value)
    setSaving(false)

    if (!result.ok) {
      const msg = {
        duplicate: 'Você já fez check-in nesta barraca hoje.',
        auth: 'Entre na demonstração para fazer check-in.',
        unknown: 'Não foi possível registrar. Tente de novo.',
      }[result.error]
      toast.error(msg)
      return
    }

    setOpen(false)
    reset()
    const missing = result.required - result.distinctCount
    toast.success(
      missing > 0
        ? `${result.distinctCount} de ${result.required}! Falta ${missing} barraca${missing > 1 ? 's' : ''} para R$ 15`
        : 'Desafio completo! R$ 15 de cashback de demonstração liberados',
      { action: { label: 'Meu desafio', onClick: () => navigate('/meu-desafio') } },
    )
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DrawerTrigger asChild>
        <Button size="lg" className="w-full">
          Fiz check-in
        </Button>
      </DrawerTrigger>

      <DrawerContent>
        <div className="mx-auto w-full max-w-md">
          <DrawerHeader className="text-left">
            <DrawerTitle className="poster text-4xl">Quanto você gastou?</DrawerTitle>
            <DrawerDescription className="text-base text-foreground">
              Compra na barraca {businessName}. Conta para o desafio e para o contador da feira.
            </DrawerDescription>
          </DrawerHeader>

          {!session ? (
            <p className="mx-4 border-2 border-ink bg-gold p-3 text-base">
              Toque em <strong>Entrar</strong> no topo e escolha o Lucas para fazer check-in.
            </p>
          ) : (
            <div className="flex flex-col gap-4 px-4">
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Valores rápidos">
                {QUICK_AMOUNTS.map((v) => {
                  const active = !other && amount === v
                  return (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setAmount(v)
                        setOther('')
                      }}
                      className={cn(
                        'poster min-h-14 cursor-pointer border-2 border-ink text-3xl',
                        active ? 'bg-ink text-gold' : 'bg-white hover:bg-muted',
                      )}
                    >
                      {formatBRL(v).replace(',00', '')}
                    </button>
                  )
                })}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="other-amount" className="label-caps text-base">
                  Outro valor (R$)
                </Label>
                <Input
                  id="other-amount"
                  inputMode="decimal"
                  placeholder="Ex.: 35"
                  value={other}
                  onChange={(e) => setOther(e.target.value.replace(/[^\d,.]/g, ''))}
                  className="h-12 border-2 border-ink bg-white text-lg"
                />
              </div>
            </div>
          )}

          <DrawerFooter>
            {session && (
              <Button size="lg" disabled={!valid || saving} onClick={confirm}>
                {saving ? 'Registrando…' : valid ? `Confirmar ${formatBRL(value as number)}` : 'Escolha um valor'}
              </Button>
            )}
            <p className="text-center text-sm text-muted-foreground">Sem pagamento real: só registra a compra.</p>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
