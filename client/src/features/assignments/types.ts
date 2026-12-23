export type AssignmentStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'REASSIGNED'
  | 'CANCELLED'

export interface Assignment {
  id: string
  complaintId: string
  assignedTo: string
  assignedBy: string
  departmentId?: string | null
  status: AssignmentStatus
  notes?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface AssignmentFilters {
  status?: AssignmentStatus
  assignedTo?: string
  assignedBy?: string
  complaintId?: string
  departmentId?: string
  page?: number
  limit?: number
}

export interface PaginatedAssignments {
  assignments: Assignment[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface CreateAssignmentInput {
  complaintId: string
  assignedTo: string
  status?: AssignmentStatus
  notes?: string
  departmentId?: string
}

export interface UpdateAssignmentInput {
  status?: AssignmentStatus
  notes?: string
  assignedTo?: string
  departmentId?: string
}
