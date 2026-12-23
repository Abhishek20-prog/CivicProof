export type PrivacyScreeningStatus = 'PENDING' | 'CLEAN' | 'FLAGGED' | 'BLOCKED'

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
}

export interface PrivacyScreeningInput {
  status: PrivacyScreeningStatus
  notes?: string
}
