import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import DevStatusPage from './pages/DevStatusPage'
import PlaceholderPage from './pages/PlaceholderPage'
import CreateStorefrontPage from './pages/business/CreateStorefrontPage'
import DashboardPage from './pages/business/DashboardPage'
import BusinessPage from './pages/consumer/BusinessPage'
import MapPage from './pages/consumer/MapPage'
import MyChallengePage from './pages/consumer/MyChallengePage'
import UiShowcasePage from './pages/dev/UiShowcasePage'
import NeighborhoodImpactPage from './pages/public/NeighborhoodImpactPage'

/**
 * App routes. Mobile screens share AppLayout (header + bottom nav);
 * the public impact screen is full-screen for the projector.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          {/* Consumer */}
          <Route path="/" element={<MapPage />} />
          <Route path="/negocio/:id" element={<BusinessPage />} />
          <Route path="/meu-desafio" element={<MyChallengePage />} />

          {/* Business owner */}
          <Route path="/empreendedor/criar" element={<CreateStorefrontPage />} />
          <Route path="/empreendedor/painel" element={<DashboardPage />} />

          {/* Dev only: Supabase health check and component preview */}
          <Route path="/dev/status" element={<DevStatusPage />} />
          <Route path="/dev/ui" element={<UiShowcasePage />} />

          <Route path="*" element={<PlaceholderPage screen="Página não encontrada" />} />
        </Route>

        {/* Public (projector) */}
        <Route path="/impacto/:local" element={<NeighborhoodImpactPage />} />
      </Routes>
    </BrowserRouter>
  )
}
