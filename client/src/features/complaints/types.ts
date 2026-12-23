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

export interface PopulatedRef {
  _id?: string
  id?: string
  name?: string
  code?: string
  slug?: string
}

export interface Complaint {
  id: string
  citizenId: string | PopulatedRef
  citizenName?: string | null
  department: string | PopulatedRef
  category: string | PopulatedRef
  description: string
  severity: ComplaintSeverity
  status: ComplaintStatus
  location?: ComplaintLocation | null
  evidenceUrls?: string[]
  duplicateOf?: string | null
  resolvedAt?: string | null
  resolvedBy?: string | PopulatedRef | null
  resolutionNotes?: string | null
  createdAt?: string
  updatedAt?: string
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

export interface CreateComplaintInput {
  department: string
  category: string
  description: string
  severity?: ComplaintSeverity
  location?: ComplaintLocation
  evidenceUrls?: string[]
}

export interface UpdateComplaintInput {
  status?: ComplaintStatus
  severity?: ComplaintSeverity
  resolutionNotes?: string
  evidenceUrls?: string[]
}

export interface Department {
  id: string
  name: string
  code: string
  description?: string | null
  category?: string
  isActive: boolean
}

export interface DepartmentCategory {
  id: string
  name: string
  slug: string
  description?: string | null
  isActive: boolean
}
