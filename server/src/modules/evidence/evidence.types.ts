export type PrivacyScreeningStatus = 'PENDING' | 'CLEAN' | 'FLAGGED' | 'BLOCKED'

export interface Evidence {
  _id?: string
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
  createdAt?: Date
  updatedAt?: Date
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
