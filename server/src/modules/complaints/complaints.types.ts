export type ComplaintStatus =
  | 'PENDING'
  | 'ACKNOWLEDGED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'REJECTED'
  | 'CLOSED'

export type ComplaintSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export interface ComplaintLocation {
  type: 'Point'
  coordinates: [number, number] // [longitude, latitude]
  address?: string | null
}

export interface Complaint {
  _id?: string
  citizenId: string
  citizenName?: string | null
  department: string
  category: string
  description: string
  severity: ComplaintSeverity
  status: ComplaintStatus
  location?: ComplaintLocation | null
  evidenceUrls?: string[]
  duplicateOf?: string | null
  resolvedAt?: Date | null
  resolvedBy?: string | null
  resolutionNotes?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export interface ComplaintFilters {
  status?: ComplaintStatus
  severity?: ComplaintSeverity
  department?: string
  category?: string
  citizenId?: string
  search?: string
  page?: number
  limit?: number
}

export interface PaginatedComplaints {
  complaints: Complaint[]
  total: number
  page: number
  limit: number
  totalPages: number
}
