export type FeedbackType = 'CHALLENGE' | 'DISPUTE' | 'APPEAL'

export type FeedbackStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED'

export interface PopulatedRef {
  _id?: string
  id?: string
  name?: string
}

export interface Feedback {
  id: string
  complaintId: string | PopulatedRef
  filedBy: string | PopulatedRef
  type: FeedbackType
  reason: string
  description?: string | null
  status: FeedbackStatus
  resolutionNotes?: string | null
  reviewedBy?: string | PopulatedRef | null
  reviewedAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface CreateFeedbackInput {
  complaintId: string
  type: FeedbackType
  reason: string
  description?: string
}

export interface UpdateFeedbackInput {
  type?: FeedbackType
  reason?: string
  description?: string | null
}

export interface ReviewFeedbackInput {
  status: 'RESOLVED' | 'REJECTED'
  resolutionNotes?: string | null
}

export interface FeedbackFilters {
  complaintId?: string
  filedBy?: string
  status?: FeedbackStatus
  type?: FeedbackType
  page?: number
  limit?: number
}

export interface PaginatedFeedback {
  feedback: Feedback[]
  total: number
  page: number
  limit: number
  totalPages: number
}
