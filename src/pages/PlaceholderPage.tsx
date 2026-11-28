import { Link } from 'react-router-dom'

interface PlaceholderPageProps {
  screen: string
  /** Build phase from CLAUDE.md section 13 that will replace this placeholder. */
  phase?: number
}

/** Temporary page for routes whose screen is not built yet. */
export default function PlaceholderPage({ screen, phase }: PlaceholderPageProps) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-extrabold">{screen}</h1>
      {phase ? <p className="text-lg">Esta tela chega na Fase {phase}.</p> : null}
      <Link to="/" className="font-semibold text-terra underline underline-offset-4">
        Voltar ao início
      </Link>
    </main>
  )
}
