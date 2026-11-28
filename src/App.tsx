import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import DevStatusPage from './pages/DevStatusPage'
import PlaceholderPage from './pages/PlaceholderPage'
import UiShowcasePage from './pages/dev/UiShowcasePage'

/**
 * App routes. Mobile screens share AppLayout (header + bottom nav);
 * the public impact screen is full-screen for the projector.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          {/* Temporary health check; Phase 2 replaces "/" with MapPage. */}
          <Route path="/" element={<DevStatusPage />} />

          {/* Consumer */}
          <Route path="/negocio/:id" element={<PlaceholderPage screen="Tela 2 · Página da barraca" phase={2} />} />
          <Route path="/meu-desafio" element={<PlaceholderPage screen="Tela 3 · Meu desafio" phase={3} />} />

          {/* Business owner */}
          <Route path="/empreendedor/criar" element={<PlaceholderPage screen="Tela 4 · Criar vitrine por voz" phase={5} />} />
          <Route path="/empreendedor/painel" element={<PlaceholderPage screen="Tela 5 · Painel do expositor" phase={6} />} />

          {/* Dev only: component preview */}
          <Route path="/dev/ui" element={<UiShowcasePage />} />

          <Route path="*" element={<PlaceholderPage screen="Página não encontrada" />} />
        </Route>

        {/* Public (projector) */}
        <Route path="/impacto/:local" element={<PlaceholderPage screen="Tela 6 · Contador da feira" phase={4} />} />
      </Routes>
    </BrowserRouter>
  )
}
