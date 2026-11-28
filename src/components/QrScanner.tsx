import { Html5Qrcode } from 'html5-qrcode'
import { CameraOff } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

interface QrScannerProps {
  /** Called once per successful read with the raw QR text. */
  onScan: (text: string) => void
}

/** Maps camera start errors to a short pt-BR message. */
function cameraErrorMessage(err: unknown): string {
  if (!window.isSecureContext) return 'A câmera só funciona em site seguro (https).'
  const name = err instanceof Error ? err.name : String(err)
  if (/NotAllowed|Permission/i.test(name)) return 'Permita o uso da câmera para ler o QR.'
  if (/NotFound|Overconstrained/i.test(name)) return 'Nenhuma câmera encontrada neste aparelho.'
  return 'Não foi possível abrir a câmera.'
}

/**
 * Live QR reader using the back camera (html5-qrcode).
 * The camera is released on unmount so the phone's camera light turns off.
 */
export default function QrScanner({ onScan }: QrScannerProps) {
  // useId returns ":r0:"-style ids; strip the colons to keep a plain DOM id.
  const elementId = `qr-${useId().replace(/:/g, '')}`
  const [error, setError] = useState<string | null>(null)
  const [starting, setStarting] = useState(true)
  // Keep the latest callback without restarting the camera on every render.
  const onScanRef = useRef(onScan)
  useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  useEffect(() => {
    const scanner = new Html5Qrcode(elementId, { verbose: false })
    let stopped = false
    let running = false

    const started = scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          if (!stopped) onScanRef.current(text)
        },
        () => {
          // Per-frame "no QR found" errors are expected; ignore them.
        },
      )
      .then(() => {
        running = true
        setStarting(false)
      })
      .catch((err: unknown) => {
        setStarting(false)
        setError(cameraErrorMessage(err))
      })

    return () => {
      stopped = true
      // Stop only after start settled (React StrictMode mounts twice in dev).
      started
        .then(() => (running ? scanner.stop() : undefined))
        .catch(() => {})
        .finally(() => {
          try {
            scanner.clear()
          } catch {
            // Element may already be gone.
          }
        })
    }
  }, [elementId])

  return (
    <div className="relative -mx-4 aspect-square overflow-hidden border-y-4 border-ink bg-ink">
      <div id={elementId} className="size-full [&_video]:size-full [&_video]:object-cover" />

      {starting && !error && (
        <p className="label-caps absolute inset-0 flex items-center justify-center text-lg text-gold">
          Abrindo a câmera…
        </p>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
          <CameraOff className="size-12 text-gold" aria-hidden="true" />
          <p className="text-lg" role="alert">
            {error}
          </p>
        </div>
      )}
    </div>
  )
}
