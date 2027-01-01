import React from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { ExternalLink, MapPin, Navigation } from 'lucide-react'
import { LocationMarker } from './LocationMarker'
import {
  isValidCoordinatePair,
  MAP_TILE_ATTRIBUTION,
  MAP_TILE_URL,
  type LocationDetailsProps,
} from './location-picker.types'

export const LocationDetails: React.FC<LocationDetailsProps> = ({
  location,
  city,
  state,
  source,
  accuracy,
  capturedAt,
  title = 'Location Information',
  compact = false,
  showDisclaimer = false,
}) => {
  const hasCoords = isValidCoordinatePair(location?.coordinates)
  const address = location?.address?.trim() || null

  if (!hasCoords && !address) {
    return (
      <div className="rounded-2xl border border-[#E3E6D8] dark:border-cd-border bg-cd-bg-secondary/60 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cd-text-muted">
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span>{title}</span>
        </div>
        <p className="mt-2 text-sm font-medium text-cd-text-muted">
          Location not provided
        </p>
      </div>
    )
  }

  const [lon, lat] = hasCoords ? location!.coordinates! : [0, 0]
  const mapsUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`
    : null

  return (
    <div className="rounded-2xl border border-[#E3E6D8] dark:border-cd-border bg-cd-surface overflow-hidden shadow-[0_2px_10px_rgba(20,61,43,0.04)]">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 bg-cd-bg-secondary/60">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cd-text-muted">
          <MapPin className="h-4 w-4 text-[#143D2B] dark:text-cd-lime" aria-hidden="true" />
          <span>{title}</span>
        </div>
        {mapsUrl && (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#143D2B] dark:text-cd-lime hover:underline"
          >
            <span>Open in Maps</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {hasCoords && (
        <div className="w-full overflow-hidden border-b border-border">
          <MapContainer
            center={[lat, lon]}
            zoom={15}
            style={{ height: compact ? '180px' : '220px', width: '100%' }}
            scrollWheelZoom={false}
          >
            <TileLayer attribution={MAP_TILE_ATTRIBUTION} url={MAP_TILE_URL} />
            <LocationMarker position={[lat, lon]} />
          </MapContainer>
        </div>
      )}

      <div className="p-4 space-y-2.5 text-sm">
        <div>
          <p className="text-xs font-semibold text-cd-text-muted">Address</p>
          <p className="text-cd-text font-medium">
            {address || 'Address not available'}
          </p>
        </div>

        {(city || state) && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            {city && (
              <div>
                <span className="block text-cd-text-muted">City</span>
                <span className="font-semibold text-cd-text">{city}</span>
              </div>
            )}
            {state && (
              <div>
                <span className="block text-cd-text-muted">State</span>
                <span className="font-semibold text-cd-text">{state}</span>
              </div>
            )}
          </div>
        )}

        {hasCoords && (
          <div className="grid grid-cols-2 gap-3 text-xs pt-1 border-t border-border">
            <div>
              <span className="block text-cd-text-muted">Latitude</span>
              <span className="font-mono font-semibold text-cd-text">{lat.toFixed(6)}</span>
            </div>
            <div>
              <span className="block text-cd-text-muted">Longitude</span>
              <span className="font-mono font-semibold text-cd-text">{lon.toFixed(6)}</span>
            </div>
          </div>
        )}

        {(source || typeof accuracy === 'number' || capturedAt) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 border-t border-border text-xs text-cd-text-muted">
            {source && (
              <span className="inline-flex items-center gap-1 font-semibold text-cd-text">
                <Navigation className="h-3 w-3 text-[#143D2B] dark:text-cd-lime" aria-hidden="true" />
                Source: {source === 'GPS' ? 'GPS' : 'Manual'}
              </span>
            )}
            {typeof accuracy === 'number' && (
              <span>Accuracy: ±{Math.round(accuracy)} m</span>
            )}
            {capturedAt && (
              <span>Captured: {new Date(capturedAt).toLocaleString()}</span>
            )}
          </div>
        )}

        {showDisclaimer && (
          <p className="text-[11px] text-cd-text-muted italic">
            GPS metadata is a supporting signal and does not conclusively prove where an image was captured.
          </p>
        )}
      </div>
    </div>
  )
}
