import { Mic, RotateCcw, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Recording stops by itself after this long (Whisper and the user both prefer short clips). */
const MAX_SECONDS = 90

/** First container the browser can record. Safari only records audio/mp4. */
function pickMimeType(): string | undefined {
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
  return candidates.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t))
}

function micErrorMessage(err: unknown): string {
  if (!window.isSecureContext) return 'O microfone só funciona em site seguro (https).'
  if (typeof MediaRecorder === 'undefined') return 'Este navegador não grava áudio.'
  const name = err instanceof Error ? err.name : String(err)
  if (/NotAllowed|Permission/i.test(name)) return 'Permita o uso do microfone para gravar.'
  if (/NotFound/i.test(name)) return 'Nenhum microfone encontrado neste aparelho.'
  return 'Não foi possível abrir o microfone.'
}

function clock(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

interface AudioRecorderProps {
  /** Called with the finished recording, or null when the user discards it. */
  onChange: (audio: Blob | null) => void
}

/** Big record/stop button with a timer and playback (MediaRecorder API). */
export default function AudioRecorder({ onChange }: AudioRecorderProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'done'>('idle')
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const startedAtRef = useRef(0)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  // Release the mic and the playback URL when leaving the page.
  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  // Timer + auto-stop.
  useEffect(() => {
    if (status !== 'recording') return
    const timer = setInterval(() => {
      const elapsed = Math.floor((performance.now() - startedAtRef.current) / 1000)
      setSeconds(elapsed)
      if (elapsed >= MAX_SECONDS) stop()
    }, 250)
    return () => clearInterval(timer)
  }, [status])

  async function start() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mimeType = pickMimeType()
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      const chunks: BlobPart[] = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' })
        setAudioUrl(URL.createObjectURL(blob))
        setStatus('done')
        onChangeRef.current(blob)
      }
      recorderRef.current = recorder
      recorder.start()
      startedAtRef.current = performance.now()
      setSeconds(0)
      setStatus('recording')
    } catch (err) {
      setError(micErrorMessage(err))
    }
  }

  function stop() {
    // stop() throws if the recorder already stopped (e.g. auto-stop + tap at the same time).
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
  }

  function discard() {
    setAudioUrl(null)
    setSeconds(0)
    setStatus('idle')
    onChangeRef.current(null)
  }

  return (
    <div className="flex flex-col items-center gap-3">
      {status !== 'done' && (
        <button
          type="button"
          onClick={status === 'recording' ? stop : start}
          aria-label={status === 'recording' ? 'Parar gravação' : 'Começar a gravar'}
          className={cn(
            'flex size-36 cursor-pointer flex-col items-center justify-center gap-1 border-4 border-ink text-white',
            status === 'recording' ? 'bg-ink text-gold' : 'bg-terra hover:bg-terra-dark',
          )}
        >
          {status === 'recording' ? (
            <>
              <Square className="size-12 fill-current" aria-hidden="true" />
              <span className="label-caps text-base">Parar</span>
            </>
          ) : (
            <>
              <Mic className="size-14" aria-hidden="true" />
              <span className="label-caps text-base">Gravar</span>
            </>
          )}
        </button>
      )}

      {status === 'recording' && (
        <p className="label-caps flex items-center gap-2 text-xl" aria-live="polite">
          <span className="size-3 animate-pulse bg-terra motion-reduce:animate-none" aria-hidden="true" />
          Gravando {clock(seconds)}
          <span className="text-base text-muted-foreground">/ {clock(MAX_SECONDS)}</span>
        </p>
      )}

      {status === 'done' && audioUrl && (
        <div className="flex w-full flex-col gap-2 border-2 border-ink bg-white p-3">
          <p className="label-caps text-base">Seu áudio · {clock(seconds)}</p>
          <audio controls src={audioUrl} className="w-full" />
          <Button variant="ghost" onClick={discard}>
            <RotateCcw aria-hidden="true" /> Gravar de novo
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="w-full border-2 border-destructive bg-white p-3 text-base text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
