import { ArrowRight, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import AudioRecorder from '@/components/AudioRecorder'
import ConsentCheckbox from '@/components/ConsentCheckbox'
import PhotoPicker from '@/components/PhotoPicker'
import SealBadge from '@/components/SealBadge'
import StorefrontPreviewForm from '@/components/StorefrontPreviewForm'
import { Button } from '@/components/ui/button'
import { useSession } from '@/lib/auth'
import { DEMO_GENERATION_DELAY_MS, demoStorefrontDraft } from '@/lib/demoFixtures'
import { generateStorefront, saveStorefront } from '@/lib/storefront'
import { isDemoMode } from '@/lib/supabase'
import type { Business, StorefrontDraft } from '@/types'

/** On-screen script so the owner knows what to say (fix from the simulated test). */
const SCRIPT = [
  'Qual o nome da sua barraca?',
  'O que você vende e por quanto?',
  'Em que dias e horários você está na feira?',
]

/** Messages rotated while the AI works, so the wait feels like progress. */
const GENERATING_STEPS = ['Ouvindo seu áudio…', 'Escrevendo sua descrição…', 'Organizando os preços…', 'Quase pronto…']

type Step = 'record' | 'generating' | 'preview' | 'done'

/** Animated "gerando sua vitrine..." state. */
function Generating() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setI((n) => Math.min(n + 1, GENERATING_STEPS.length - 1)), 1400)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex min-h-[55dvh] flex-col items-center justify-center gap-6 text-center" aria-live="polite">
      <div className="flex items-end gap-2" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className="w-5 animate-bounce bg-terra motion-reduce:animate-none"
            style={{ height: `${28 + (n % 3) * 18}px`, animationDelay: `${n * 120}ms` }}
          />
        ))}
      </div>
      <p className="poster text-5xl">Gerando sua vitrine</p>
      <p className="label-caps text-lg text-terra-dark">{GENERATING_STEPS[i]}</p>
    </div>
  )
}

/** Tela 4: voice storefront. Record → AI draft → editable preview + LGPD consent → publish. */
export default function CreateStorefrontPage() {
  const { session, loading: sessionLoading } = useSession()
  const [step, setStep] = useState<Step>('record')
  const [audio, setAudio] = useState<Blob | null>(null)
  const [photos, setPhotos] = useState<File[]>([])
  const [draft, setDraft] = useState<StorefrontDraft | null>(null)
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState<Business | null>(null)

  // Each step starts at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step])

  /**
   * Goes back to the record step with a clean slate. AudioRecorder remounts empty,
   * so the previous recording must be dropped too; otherwise "Gerar minha vitrine"
   * stays enabled and silently re-sends the old audio.
   */
  function backToRecord() {
    setAudio(null)
    setDraft(null)
    setStep('record')
  }

  async function generate(source: Blob | 'demo') {
    setError(null)
    setStep('generating')
    try {
      const next =
        source === 'demo'
          ? await new Promise<StorefrontDraft>((r) => setTimeout(() => r(demoStorefrontDraft()), DEMO_GENERATION_DELAY_MS))
          : await generateStorefront(source, undefined, () =>
              toast.info('Sem conexão com a IA: mostramos o exemplo da Cida.'),
            )
      setDraft(next)
      setStep('preview')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não conseguimos montar sua vitrine agora. Tente de novo.')
      backToRecord()
    }
  }

  async function publish() {
    if (!draft) return
    setSaving(true)
    try {
      const business = await saveStorefront(draft, photos, consent)
      setSaved(business)
      setStep('done')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não conseguimos salvar sua vitrine. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  if (sessionLoading) return null

  if (!session) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="poster text-5xl">Sua vitrine por voz</h1>
        <p className="border-2 border-ink bg-gold p-4 text-lg">
          Toque em <strong>Entrar</strong> no topo e escolha a <strong>Cida</strong> ou o <strong>Kauê</strong> para
          criar a vitrine.
        </p>
      </div>
    )
  }

  if (step === 'generating') return <Generating />

  if (step === 'done' && saved) {
    return (
      <div className="flex flex-col gap-6">
        <div className="animate-stamp -rotate-2 border-4 border-ink bg-gold p-5 text-center [--stamp-rotate:-2deg]">
          <p className="label-caps text-base">Pronto!</p>
          <p className="poster text-5xl">Vitrine publicada</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="poster text-4xl">{saved.name}</p>
          <div>
            <SealBadge status={saved.seal_status} size="lg" />
          </div>
          {saved.seal_status === 'pending' && (
            <p className="text-base">
              Sua barraca aparece no mapa da feira quando 2 barracas com selo confirmarem.
              {!saved.lgpd_consent_at && ' Para pedir o selo, autorize no painel.'}
            </p>
          )}
        </div>
        <Button asChild size="lg">
          <Link to={`/negocio/${saved.id}`}>
            Ver minha vitrine <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link to="/empreendedor/painel">Ir para o painel e pegar meu QR</Link>
        </Button>
      </div>
    )
  }

  if (step === 'preview' && draft) {
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <p className="label-caps flex items-center gap-2 text-base text-terra-dark">
            <Sparkles className="size-5" aria-hidden="true" /> Feita a partir do seu áudio
          </p>
          <h1 className="poster text-5xl">Confira sua vitrine</h1>
          <p className="border-l-4 border-gold pl-3 text-base">
            A gente nunca inventa preço, telefone ou horário: o que não foi dito fica em branco para você completar.
          </p>
        </header>

        <StorefrontPreviewForm draft={draft} onChange={setDraft} />

        <section className="flex flex-col gap-2">
          <p className="label-caps text-base">Fotos</p>
          <PhotoPicker photos={photos} onChange={setPhotos} />
        </section>

        <ConsentCheckbox checked={consent} onChange={setConsent} />

        <div className="flex flex-col gap-2">
          <Button size="lg" onClick={publish} disabled={saving}>
            {saving ? 'Publicando…' : 'Publicar vitrine'}
          </Button>
          <Button variant="ghost" onClick={backToRecord} disabled={saving}>
            Gravar outro áudio
          </Button>
        </div>
      </div>
    )
  }

  // Step: record
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="label-caps text-base text-terra-dark">Vitrine em 2 minutos</p>
        <h1 className="poster text-6xl">
          Fale.
          <br />A gente <span className="text-terra">monta.</span>
        </h1>
      </header>

      <section aria-labelledby="script-title" className="-mx-4 border-y-4 border-ink bg-gold px-4 py-4">
        <h2 id="script-title" className="label-caps text-base">
          Grave respondendo:
        </h2>
        <ol className="mt-2 flex flex-col gap-2">
          {SCRIPT.map((q, i) => (
            <li key={q} className="flex items-baseline gap-3">
              <span className="poster text-4xl">{i + 1}</span>
              <span className="text-xl font-semibold">{q}</span>
            </li>
          ))}
        </ol>
      </section>

      <AudioRecorder onChange={setAudio} />

      {error && (
        <p role="alert" className="border-2 border-destructive bg-white p-3 text-base text-destructive">
          {error}
        </p>
      )}

      <section className="flex flex-col gap-2">
        <p className="label-caps text-base">Fotos</p>
        <PhotoPicker photos={photos} onChange={setPhotos} />
      </section>

      <Button size="lg" disabled={!audio} onClick={() => audio && generate(audio)}>
        <Sparkles aria-hidden="true" /> Gerar minha vitrine
      </Button>

      {/* Demo safety net: the pitch must work without a mic or internet. */}
      {isDemoMode && (
        <Button variant="ghost" onClick={() => generate('demo')}>
          Sem microfone? Usar o exemplo da Cida
        </Button>
      )}
    </div>
  )
}
