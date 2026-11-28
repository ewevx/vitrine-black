import { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
  value: number
  /** Turns the in-between number into text, e.g. currency. */
  format: (n: number) => string
  /** Animation length in ms. */
  duration?: number
  className?: string
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Counts up (or down) from the previously shown value to `value` with an ease-out curve.
 * The first render starts from 0 so the projector counter "fills up" when it opens.
 */
export default function AnimatedNumber({ value, format, duration = 1400, className }: AnimatedNumberProps) {
  const [shown, setShown] = useState(0)
  const shownRef = useRef(0)

  useEffect(() => {
    const from = shownRef.current
    if (from === value) return
    if (reducedMotion()) {
      shownRef.current = value
      const id = requestAnimationFrame(() => setShown(value))
      return () => cancelAnimationFrame(id)
    }

    let frame = 0
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const next = from + (value - from) * eased
      shownRef.current = next
      setShown(next)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return (
    // Screen readers get the final value, not every animation frame.
    <span className={className}>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}
