import React, { useCallback, useRef, useState } from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { Crosshair, Check } from 'lucide-react'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { LocationSearch } from './LocationSearch'
import { LocationMarker, MapClickHandler, MapRecenter } from './LocationMarker'
import {
  GEOCODING_API_BASE,
  MAP_TILE_ATTRIBUTION,
  MAP_TILE_URL,
  type LocationPickerProps,
  type LocationSource,
  type NominatimResult,
} from './location-picker.types'

const reverseCache = new Map<
  string,
  { address: string; city?: string; state?: string }
>()

async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<{ address: string; city?: string; state?: string }> {
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`
  if (reverseCache.has(key)) return reverseCache.get(key)!

  try {
    const res = await fetch(
      `${GEOCODING_API_BASE}/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } },
    )
    if (!res.ok) return { address: '' }
    const data = await res.json()
    const result = {
      address: data?.display_name || '',
      city: data?.address?.city || data?.address?.town || data?.address?.village || undefined,
      state: data?.address?.state || undefined,
    }
    reverseCache.set(key, result)
    return result
  } catch {
    return { address: '' }
  }
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  initialLocation,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm location',
}) => {
  const [position, setPosition] = useState<[number, number]>(
    initialLocation ? [initialLocation.lat, initialLocation.lng] : [28.6139, 77.209],
  )
  const [address, setAddress] = useState(initialLocation?.address || '')
  const [city, setCity] = useState<string | undefined>(initialLocation?.city)
  const [stateName, setStateName] = useState<string | undefined>(initialLocation?.state)
  const [source, setSource] = useState<LocationSource>(initialLocation?.source || 'MANUAL')
  const [accuracy, setAccuracy] = useState<number | undefined>(initialLocation?.accuracy)
  const [locating, setLocating] = useState(false)
  const [geoMessage, setGeoMessage] = useState('')
  const lastReverseRef = useRef(0)

  const handlePick = useCallback(
    async (lat: number, lng: number, nextSource: LocationSource = 'MANUAL', nextAccuracy?: number) => {
      setPosition([lat, lng])
      setSource(nextSource)
      setAccuracy(nextAccuracy)
      setGeoMessage('')

      const now = Date.now()
      if (now - lastReverseRef.current < 800) {
        return
      }
      lastReverseRef.current = now

      const info = await reverseGeocode(lat, lng)
      if (info.address) {
        setAddress(info.address)
        setCity(info.city)
        setStateName(info.state)
      }
    },
    [],
  )

  const handleSelectSearch = useCallback((result: NominatimResult) => {
    const lat = parseFloat(result.lat)
    const lng = parseFloat(result.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
    setPosition([lat, lng])
    setAddress(result.display_name)
    setCity(result.address?.city || result.address?.town || result.address?.village)
    setStateName(result.address?.state)
    setSource('MANUAL')
    setAccuracy(undefined)
    setGeoMessage('')
  }, [])

  const handleUseCurrentLocation = useCallback(() => {
    setGeoMessage('')
    if (!navigator.geolocation) {
      setGeoMessage('Geolocation is not supported by this browser.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy: acc } = pos.coords
        await handlePick(latitude, longitude, 'GPS', Number.isFinite(acc) ? acc : undefined)
        setLocating(false)
      },
      (err) => {
        setLocating(false)
        setGeoMessage(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. You can click the map or search an address instead.'
            : 'Unable to retrieve your current location.',
        )
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }, [handlePick])

  return (
    <div className="space-y-3 rounded-2xl border border-[#E3E6D8] dark:border-cd-border bg-cd-surface p-4 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <LocationSearch onSelect={handleSelectSearch} />
        <Button
          type="button"
          variant="secondary"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="shrink-0"
        >
          <Crosshair className="h-4 w-4" aria-hidden="true" />
          {locating ? 'Locating…' : 'Use current location'}
        </Button>
      </div>

      {geoMessage && (
        <p className="text-xs font-medium text-badge-danger-fg">{geoMessage}</p>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E3E6D8] dark:border-cd-border">
        <MapContainer
          center={position}
          zoom={14}
          style={{ height: '300px', width: '100%' }}
          scrollWheelZoom
        >
          <TileLayer attribution={MAP_TILE_ATTRIBUTION} url={MAP_TILE_URL} />
          <MapRecenter center={position} />
          <MapClickHandler onPick={(lat, lng) => void handlePick(lat, lng, 'MANUAL')} />
          <LocationMarker
            position={position}
            draggable
            onDragEnd={(lat, lng) => void handlePick(lat, lng, 'MANUAL')}
          />
        </MapContainer>
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cd-text-muted">
          <label htmlFor="lp-selected-address" className="font-semibold text-cd-text">
            Selected address
          </label>
          <span className="font-mono">
            {position[0].toFixed(6)}, {position[1].toFixed(6)}
            {source === 'GPS' ? ' • GPS' : ' • Manual'}
            {typeof accuracy === 'number' ? ` (±${Math.round(accuracy)}m)` : ''}
          </span>
        </div>
        <Input
          id="lp-selected-address"
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Click the map, drag the pin, or type an address..."
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() =>
            onConfirm({
              lat: position[0],
              lng: position[1],
              address: address.trim() || undefined,
              city,
              state: stateName,
              source,
              accuracy,
            })
          }
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          {confirmLabel}
        </Button>
      </div>
    </div>
  )
}
