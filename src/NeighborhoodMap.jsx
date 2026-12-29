import { useEffect } from 'react'
import { Circle, MapContainer, TileLayer, useMap } from 'react-leaflet'
import { Navigation } from 'lucide-react'

const initialCoord = [12.9784, 77.6408]

export default function NeighborhoodMap({ volunteers, location, onLocate }) {
  const you = location || initialCoord
  function Recenter() {
    const map = useMap()
    useEffect(() => { map.setView(you, 14) }, [map, you[0], you[1]])
    return null
  }
  return (
    <div className="map-wrap">
      <MapContainer center={you} zoom={14} scrollWheelZoom={false} className="map">
        <Recenter />
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Circle center={you} radius={170} pathOptions={{ color: '#228b69', fillColor: '#67c5a0', fillOpacity: 0.15 }} />
        <Circle center={you} radius={45} pathOptions={{ color: '#fff', fillColor: '#278b70', fillOpacity: 1 }} />
        {volunteers.filter(v => v.available && Number.isFinite(v.lat) && Number.isFinite(v.lng)).map((volunteer, index) => (
          <Circle key={volunteer.user_id || volunteer.name} center={[volunteer.lat, volunteer.lng]} radius={36} pathOptions={{ color: '#fff', weight: 4, fillColor: ['#6488dd', '#e6a65e', '#9273bf'][index % 3], fillOpacity: 1 }} />
        ))}
      </MapContainer>
      <div className="map-label"><span className="map-dot you-dot" /> You <span className="map-dot volunteer-dot" /> Available volunteer</div>
      <button className="map-locate" onClick={onLocate} aria-label="Use my current location"><Navigation size={17} /></button>
      {!location && <span className="map-demo-label">Sample area · allow location for your area</span>}
    </div>
  )
}
