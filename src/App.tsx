import { BrowserRouter, Route, Routes } from 'react-router-dom'
import DevStatusPage from './pages/DevStatusPage'
import PlaceholderPage from './pages/PlaceholderPage'

/**
 * App routes. Phase 1 only wires the router: every screen is a placeholder
 * until its phase is built (see CLAUDE.md, section 13).
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Temporary health check; Phase 2 replaces "/" with MapPage. */}
        <Route path="/" element={<DevStatusPage />} />

        {/* Consumer */}
        <Route path="/negocio/:id" element={<PlaceholderPage screen="Tela 2 · Página da barraca" phase={2} />} />
        <Route path="/meu-desafio" element={<PlaceholderPage screen="Tela 3 · Meu desafio" phase={3} />} />

        {/* Business owner */}
        <Route path="/empreendedor/criar" element={<PlaceholderPage screen="Tela 4 · Criar vitrine por voz" phase={5} />} />
        <Route path="/empreendedor/painel" element={<PlaceholderPage screen="Tela 5 · Painel do expositor" phase={6} />} />

        {/* Public */}
        <Route path="/impacto/:local" element={<PlaceholderPage screen="Tela 6 · Contador da feira" phase={4} />} />

        <Route path="*" element={<PlaceholderPage screen="Página não encontrada" />} />
      </Routes>
    </BrowserRouter>
  )
}
