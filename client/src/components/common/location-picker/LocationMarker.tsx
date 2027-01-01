import React, { useEffect } from 'react'
import { Marker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

// Vite-safe Leaflet marker icon assets bundled locally
export const civicProofMarkerIcon = L.icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

export const MapClickHandler: React.FC<{
  onPick: (lat: number, lng: number) => void
}> = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

export const MapRecenter: React.FC<{
  center: [number, number]
}> = ({ center }) => {
  const map = useMap()
  useEffect(() => {
    map.setView(center)
  }, [center, map])
  return null
}

interface LocationMarkerProps {
  position: [number, number]
  draggable?: boolean
  onDragEnd?: (lat: number, lng: number) => void
}

export const LocationMarker: React.FC<LocationMarkerProps> = ({
  position,
  draggable = false,
  onDragEnd,
}) => {
  return (
    <Marker
      position={position}
      icon={civicProofMarkerIcon}
      draggable={draggable}
      eventHandlers={
        draggable && onDragEnd
          ? {
              dragend: (e) => {
                const marker = e.target as L.Marker
                const latLng = marker.getLatLng()
                onDragEnd(latLng.lat, latLng.lng)
              },
            }
          : undefined
      }
    />
  )
}
