import { ArrowLeft, QrCode } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import QrScanner from '@/components/QrScanner'
import { parseStallQr } from '@/components/qrPayload'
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
import { useChallenge } from '@/hooks/useChallenge'
import { useSession } from '@/lib/auth'
import { createCheckin } from '@/lib/checkins'
import { formatBRL } from '@/lib/format'
import { isDemoMode } from '@/lib/supabase'
import { cn } from '@/lib/utils'

const QUICK_AMOUNTS = [10, 20, 30, 50]

type Step = 'scan' | 'amount'

interface CheckinDrawerProps {
  businessId: string
  businessName: string
  /**
   * Open straight on the amount step. Used when the visitor arrived through the
   * stall's printed QR (/negocio/{id}?checkin=1), so the QR was already read.
   */
  openFromQr?: boolean
}

/**
 * "Fiz check-in" flow: read the stall's QR, pick the amount spent, confirm.
 * After saving it shows "X de 3!" and links to Meu desafio.
 */
export default function CheckinDrawer({ businessId, businessName, openFromQr = false }: CheckinDrawerProps) {
  const navigate = useNavigate()
  const { session } = useSession()
  const { challenge, refresh } = useChallenge()
  const [open, setOpen] = useState(openFromQr)
  const [step, setStep] = useState<Step>(openFromQr ? 'amount' : 'scan')
  const [scanMsg, setScanMsg] = useState<string | null>(null)
  const [amount, setAmount] = useState<number | null>(null)
  const [other, setOther] = useState('')
  const [saving, setSaving] = useState(false)

  const otherValue = Number(other.replace(',', '.'))
  const value = other ? otherValue : amount
  const valid = value !== null && Number.isFinite(value) && value > 0
  const prize = formatBRL(challenge?.cashback_brl ?? 15).replace(',00', '')

  function reset() {
    setStep('scan')
    setScanMsg(null)
    setAmount(null)
    setOther('')
  }

  function handleScan(text: string) {
    const id = parseStallQr(text)
    if (id === businessId.toLowerCase()) {
      setScanMsg(null)
      setStep('amount')
    } else if (id) {
      setScanMsg('Esse QR é de outra barraca. Abra a página dela para fazer check-in.')
    } else {
      setScanMsg('QR não reconhecido. Use o QR da Vitrine Black colado na barraca.')
    }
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
    void refresh()
    const missing = result.required - result.distinctCount
    toast.success(
      missing > 0
        ? `${result.distinctCount} de ${result.required}! Falta ${missing} barraca${missing > 1 ? 's' : ''} para ${prize}`
        : `Desafio completo! ${prize} de cashback de demonstração liberados`,
      { action: { label: 'Meu desafio', onClick: () => navigate('/meu-desafio') } },
    )
  }

  const title = !session ? 'Fazer check-in' : step === 'scan' ? 'Aponte para o QR' : 'Quanto você gastou?'
  const description =
    step === 'scan'
      ? `Leia o QR da Vitrine Black na barraca ${businessName}.`
      : `Compra na barraca ${businessName}. Conta para o desafio e para o contador da feira.`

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
          <QrCode aria-hidden="true" /> Fiz check-in
        </Button>
      </DrawerTrigger>

      <DrawerContent>
        <div className="mx-auto w-full max-w-md overflow-y-auto">
          <DrawerHeader className="text-left">
            <DrawerTitle className="poster text-4xl">{title}</DrawerTitle>
            <DrawerDescription className="text-base text-foreground">{description}</DrawerDescription>
          </DrawerHeader>

          {!session && (
            <p className="mx-4 border-2 border-ink bg-gold p-3 text-base">
              Toque em <strong>Entrar</strong> no topo e escolha <strong>entrar como visitante</strong> (ou o Lucas)
              para fazer check-in.
            </p>
          )}

          {session && step === 'scan' && (
            <div className="flex flex-col gap-3 px-4">
              {/* Mounted only while this step is visible, so the camera turns off afterwards. */}
              {open && <QrScanner onScan={handleScan} />}
              {scanMsg && (
                <p role="alert" className="border-2 border-destructive bg-white p-3 text-base text-destructive">
                  {scanMsg}
                </p>
              )}
              {/* Demo safety net: the pitch must not depend on the camera or the lighting. */}
              {isDemoMode && (
                <Button variant="outline" onClick={() => setStep('amount')}>
                  Estou na barraca, seguir sem QR
                </Button>
              )}
            </div>
          )}

          {session && step === 'amount' && (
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
            {session && step === 'amount' && (
              <>
                <Button size="lg" disabled={!valid || saving} onClick={confirm}>
                  {saving ? 'Registrando…' : valid ? `Confirmar ${formatBRL(value as number)}` : 'Escolha um valor'}
                </Button>
                {!openFromQr && (
                  <Button variant="ghost" onClick={() => setStep('scan')}>
                    <ArrowLeft aria-hidden="true" /> Ler o QR de novo
                  </Button>
                )}
              </>
            )}
            <p className="text-center text-sm text-muted-foreground">Sem pagamento real: só registra a compra.</p>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
