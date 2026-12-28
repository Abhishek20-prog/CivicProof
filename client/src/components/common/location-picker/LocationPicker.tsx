import React, { useState, useEffect, useRef, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'

export interface LocationValue {
  lat: number
  lng: number
  address?: string
}

export interface LocationPickerProps {
  initialLocation?: LocationValue | null
  onConfirm: (value: LocationValue) => void
  onCancel: () => void
}

// Fix default marker icon for bundlers
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

interface NominatimResult {
  place_id: number
  lat: string
  lon: string
  display_name: string
}

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search'
const NOMINATIM_REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse'

const cache = new Map<string, NominatimResult[]>()

async function searchPlaces(query: string): Promise<NominatimResult[]> {
  const key = query.trim().toLowerCase()
  if (cache.has(key)) return cache.get(key)!
  const res = await fetch(
    `${NOMINATIM_SEARCH_URL}?q=${encodeURIComponent(query)}&format=json&limit=5`,
    {
      headers: { 'Accept-Language': 'en' },
    },
  )
  if (!res.ok) throw new Error('Nominatim search failed')
  const data: NominatimResult[] = await res.json()
  cache.set(key, data)
  return data
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const res = await fetch(
    `${NOMINATIM_REVERSE_URL}?lat=${lat}&lon=${lng}&format=json`,
  )
  if (!res.ok) return ''
  const data = await res.json()
  return data?.display_name || ''
}

// Component that captures click events on the map
const ClickHandler: React.FC<{ onPick: (lat: number, lng: number) => void }> = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

// Component that recenters the map when center changes
const Recenter: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap()
  useEffect(() => {
    map.setView(center)
  }, [center, map])
  return null
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  initialLocation,
  onConfirm,
  onCancel,
}) => {
  const [position, setPosition] = useState<[number, number]>(
    initialLocation ? [initialLocation.lat, initialLocation.lng] : [20.5937, 78.9629],
  )
  const [address, setAddress] = useState(initialLocation?.address || '')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<NominatimResult[]>([])
  const [searching, setSearching] = useState(false)
  const [locating, setLocating] = useState(false)
  const [geoError, setGeoError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastSearchRef = useRef(0)

  const handlePick = useCallback(async (lat: number, lng: number) => {
    setPosition([lat, lng])
    const addr = await reverseGeocode(lat, lng)
    if (addr) setAddress(addr)
  }, [])

  const handleSearch = useCallback((q: string) => {
    setQuery(q)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!q.trim()) {
      setResults([])
      return
    }
    debounceRef.current = setTimeout(async () => {
      const now = Date.now()
      const elapsed = now - lastSearchRef.current
      if (elapsed < 1000) {
        await new Promise((r) => setTimeout(r, 1000 - elapsed))
      }
      lastSearchRef.current = Date.now()
      setSearching(true)
      try {
        const data = await searchPlaces(q)
        setResults(data)
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 400)
  }, [])

  const handleUseCurrentLocation = useCallback(() => {
    setGeoError('')
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by this browser.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        await handlePick(latitude, longitude)
        setLocating(false)
      },
      (err) => {
        setLocating(false)
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied.'
            : 'Unable to retrieve current location.',
        )
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }, [handlePick])

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search address or place..."
          aria-label="Search location"
        />
        <Button
          type="button"
          variant="secondary"
          onClick={handleUseCurrentLocation}
          disabled={locating}
        >
          {locating ? 'Locating...' : 'Use current location'}
        </Button>
      </div>

      {searching && (
        <p className="text-xs text-muted-foreground">Searching...</p>
      )}

      {results.length > 0 && (
        <ul className="max-h-40 overflow-y-auto rounded-xl border border-border bg-card">
          {results.map((r) => (
            <li key={r.place_id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={async () => {
                  const lat = parseFloat(r.lat)
                  const lng = parseFloat(r.lon)
                  setPosition([lat, lng])
                  setAddress(r.display_name)
                  setResults([])
                  setQuery(r.display_name)
                }}
              >
                {r.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {geoError && (
        <p className="text-xs text-destructive">{geoError}</p>
      )}

      <div className="overflow-hidden rounded-xl border border-border">
        <MapContainer
          center={position}
          zoom={13}
          style={{ height: '320px', width: '100%' }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Recenter center={position} />
          <ClickHandler onPick={handlePick} />
          <Marker
            position={position}
            icon={defaultIcon}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const m = e.target as L.Marker
                const p = m.getLatLng()
                handlePick(p.lat, p.lng)
              },
            }}
          />
        </MapContainer>
      </div>

      <div>
        <label className="text-sm font-medium">Selected address</label>
        <Input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Address (editable)"
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={() =>
            onConfirm({ lat: position[0], lng: position[1], address: address.trim() || undefined })
          }
        >
          Confirm location
        </Button>
      </div>
    </div>
  )
}

export default LocationPicker
