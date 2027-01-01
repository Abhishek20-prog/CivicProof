export type LocationSource = 'GPS' | 'MANUAL'

export interface LocationValue {
  lat: number
  lng: number
  address?: string
  city?: string
  state?: string
  source?: LocationSource
  accuracy?: number
}

export interface NominatimResult {
  place_id: number
  lat: string
  lon: string
  display_name: string
  address?: {
    city?: string
    town?: string
    village?: string
    county?: string
    state?: string
  }
}

export interface LocationPickerProps {
  initialLocation?: LocationValue | null
  onConfirm: (value: LocationValue) => void
  onCancel: () => void
  confirmLabel?: string
}

export interface LocationDetailsProps {
  location?: {
    type?: 'Point'
    coordinates?: [number, number] | number[]
    address?: string | null
  } | null
  city?: string | null
  state?: string | null
  source?: LocationSource | null
  accuracy?: number | null
  capturedAt?: string | null
  title?: string
  compact?: boolean
  showDisclaimer?: boolean
}

export const MAP_TILE_URL =
  import.meta.env.VITE_MAP_TILE_URL ||
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

export const MAP_TILE_ATTRIBUTION =
  import.meta.env.VITE_MAP_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

export const GEOCODING_API_BASE = (
  import.meta.env.VITE_GEOCODING_API_URL || 'https://nominatim.openstreetmap.org'
).replace(/\/+$/, '')

export function isValidCoordinatePair(
  coords?: [number, number] | number[] | null,
): coords is [number, number] {
  if (!Array.isArray(coords) || coords.length !== 2) return false
  const [lon, lat] = coords
  return (
    typeof lon === 'number' &&
    typeof lat === 'number' &&
    Number.isFinite(lon) &&
    Number.isFinite(lat) &&
    lon >= -180 &&
    lon <= 180 &&
    lat >= -90 &&
    lat <= 90 &&
    !(lon === 0 && lat === 0)
  )
}
