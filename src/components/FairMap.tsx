import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import type { Business } from '@/types'

/** Approximate center of Feira da Aurora (Rua da Aurora, Recife). */
const FAIR_CENTER: [number, number] = [-8.06, -34.88]

interface FairMapProps {
  businesses: Business[]
}

/** Square ink pin with the stall's initial; a divIcon avoids Leaflet's broken default PNG paths in Vite. */
function pinFor(business: Business) {
  const initial = business.name.trim().charAt(0).toUpperCase()
  return L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;display:grid;place-items:center;background:#1d1410;color:#e9b13b;border:2px solid #e9b13b;font:900 15px Archivo,sans-serif">${initial}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

/**
 * OpenStreetMap view of the fair with one pin per stall. Tapping a pin opens the stall page.
 * Wrapped in "isolate" so Leaflet's z-indexes stay below the sticky header.
 */
export default function FairMap({ businesses }: FairMapProps) {
  const navigate = useNavigate()
  const located = businesses.filter((b) => b.lat !== null && b.lng !== null)
  // Frame all stalls when we have them; otherwise fall back to the fair center.
  const bounds = located.length > 1 ? L.latLngBounds(located.map((b) => [b.lat as number, b.lng as number])) : undefined
  // Remount when the set of pins changes so the map re-fits the new bounds.
  const key = located.map((b) => b.id).join(',')

  return (
    <div className="relative isolate -mx-4 h-72 border-b-4 border-ink">
      <MapContainer
        key={key}
        center={bounds ? undefined : (located[0] ? [located[0].lat as number, located[0].lng as number] : FAIR_CENTER)}
        zoom={bounds ? undefined : 16}
        bounds={bounds}
        boundsOptions={{ padding: [20, 20] }}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {located.map((b) => (
          <Marker
            key={b.id}
            position={[b.lat as number, b.lng as number]}
            icon={pinFor(b)}
            title={b.name}
            eventHandlers={{ click: () => navigate(`/negocio/${b.id}`) }}
          >
            <Tooltip direction="top" offset={[0, -14]}>
              {b.name}
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
