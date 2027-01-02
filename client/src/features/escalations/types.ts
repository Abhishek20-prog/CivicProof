export type EscalationStatus = 'OPEN' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED'

export type EscalationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export interface PopulatedRef {
  _id?: string
  id?: string
  name?: string
  email?: string
}

export interface Escalation {
  id: string
  complaintId: string | PopulatedRef
  raisedBy: string | PopulatedRef
  reason: string
  description?: string | null
  priority: EscalationPriority
  status: EscalationStatus
  escalatedTo?: string | PopulatedRef | null
  resolutionNotes?: string | null
  resolvedBy?: string | PopulatedRef | null
  resolvedAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface CreateEscalationInput {
  complaintId: string
  reason: string
  description?: string
  priority?: EscalationPriority
  escalatedTo?: string
}

export interface UpdateEscalationInput {
  reason?: string
  description?: string | null
  priority?: EscalationPriority
  status?: EscalationStatus
  resolutionNotes?: string | null
}

export interface EscalationFilters {
  complaintId?: string
  raisedBy?: string
  status?: EscalationStatus
  priority?: EscalationPriority
  page?: number
  limit?: number
}

export interface PaginatedEscalations {
  escalations: Escalation[]
  total: number
  page: number
  limit: number
  totalPages: number
}
