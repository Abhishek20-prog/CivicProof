import React, { useEffect, useRef, useState } from 'react'
import { MapPin, Search } from 'lucide-react'
import { Input } from '../../ui/Input'
import {
  GEOCODING_API_BASE,
  type NominatimResult,
} from './location-picker.types'

const searchCache = new Map<string, NominatimResult[]>()

async function searchPlaces(query: string): Promise<NominatimResult[]> {
  const key = query.trim().toLowerCase()
  if (searchCache.has(key)) return searchCache.get(key)!

  const res = await fetch(
    `${GEOCODING_API_BASE}/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`,
    {
      headers: { 'Accept-Language': 'en' },
    },
  )
  if (!res.ok) throw new Error('Address search is temporarily unavailable.')
  const data: NominatimResult[] = await res.json()
  searchCache.set(key, data)
  return data
}

interface LocationSearchProps {
  onSelect: (result: NominatimResult) => void
  placeholder?: string
}

export const LocationSearch: React.FC<LocationSearchProps> = ({
  onSelect,
  placeholder = 'Search address, street, or landmark...',
}) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<NominatimResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastRequestRef = useRef(0)

  const handleInputChange = (value: string) => {
    setQuery(value)
    setSearchError('')
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!value.trim() || value.trim().length < 3) {
      setResults([])
      setSearching(false)
      return
    }

    debounceRef.current = setTimeout(async () => {
      const now = Date.now()
      const elapsed = now - lastRequestRef.current
      if (elapsed < 1000) {
        await new Promise((r) => setTimeout(r, 1000 - elapsed))
      }
      lastRequestRef.current = Date.now()
      setSearching(true)
      try {
        const data = await searchPlaces(value)
        setResults(data)
        if (data.length === 0) {
          setSearchError('No matching locations found.')
        }
      } catch (err) {
        setResults([])
        setSearchError(
          err instanceof Error ? err.message : 'Unable to search addresses right now.',
        )
      } finally {
        setSearching(false)
      }
    }, 450)
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  return (
    <div className="relative flex-1 min-w-0">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cd-text-muted"
          aria-hidden="true"
        />
        <Input
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search location"
          className="pl-9"
        />
      </div>

      {searching && (
        <p className="mt-1 text-xs text-cd-text-muted">Searching locations…</p>
      )}
      {searchError && !searching && (
        <p className="mt-1 text-xs text-cd-text-muted">{searchError}</p>
      )}

      {results.length > 0 && (
        <ul className="absolute z-[1000] mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-[#E3E6D8] dark:border-cd-border bg-cd-surface shadow-lg divide-y divide-border">
          {results.map((r) => (
            <li key={r.place_id}>
              <button
                type="button"
                className="flex w-full items-start gap-2 px-3 py-2 text-left text-xs sm:text-sm text-cd-text hover:bg-cd-bg-secondary transition-colors"
                onClick={() => {
                  onSelect(r)
                  setQuery(r.display_name)
                  setResults([])
                  setSearchError('')
                }}
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#143D2B] dark:text-cd-lime" />
                <span className="line-clamp-2">{r.display_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
