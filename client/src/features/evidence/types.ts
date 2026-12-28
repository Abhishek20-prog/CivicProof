export type PrivacyScreeningStatus = 'PENDING' | 'CLEAN' | 'FLAGGED' | 'BLOCKED'

export interface EvidenceLocation {
  type: 'Point'
  coordinates: [number, number]
  address?: string | null
}

export interface Evidence {
  id: string
  complaintId: string
  uploadedBy: string
  originalName: string
  fileSize: number
  mimeType: string
  cloudinaryPublicId: string
  secureUrl: string
  width?: number | null
  height?: number | null
  location?: EvidenceLocation | null
  locationSource?: 'GPS' | 'MANUAL' | null
  locationAccuracy?: number | null
  locationAddress?: string | null
  locationCapturedAt?: string
  privacyScreeningStatus: PrivacyScreeningStatus
  privacyScreeningNotes?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface EvidenceFilters {
  complaintId?: string
  uploadedBy?: string
  privacyScreeningStatus?: PrivacyScreeningStatus
  page?: number
  limit?: number
}

export interface PaginatedEvidence {
  evidence: Evidence[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface UploadEvidenceInput {
  complaintId: string
  originalName: string
  fileSize: number
  mimeType: string
  cloudinaryPublicId: string
  secureUrl: string
  width?: number
  height?: number
  location?: EvidenceLocation
  locationSource?: 'GPS' | 'MANUAL'
  locationAccuracy?: number
  locationAddress?: string
  locationCapturedAt?: string
}

export interface PrivacyScreeningInput {
  status: PrivacyScreeningStatus
  notes?: string
}
