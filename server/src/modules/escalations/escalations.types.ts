import mongoose from 'mongoose'

export type EscalationStatus = 'OPEN' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED'

export type EscalationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export interface IEscalation extends mongoose.Document {
  complaint: mongoose.Types.ObjectId
  raisedBy: mongoose.Types.ObjectId
  reason: string
  description?: string | null
  priority: EscalationPriority
  status: EscalationStatus
  escalatedTo?: mongoose.Types.ObjectId | null
  resolutionNotes?: string | null
  resolvedBy?: mongoose.Types.ObjectId | null
  resolvedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export interface Escalation {
  _id?: string
  complaint: string
  raisedBy: string
  reason: string
  description?: string | null
  priority: EscalationPriority
  status: EscalationStatus
  escalatedTo?: string | null
  resolutionNotes?: string | null
  resolvedBy?: string | null
  resolvedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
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
