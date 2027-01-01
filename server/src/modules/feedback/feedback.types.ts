export type FeedbackType = 'CHALLENGE' | 'DISPUTE' | 'APPEAL'

export type FeedbackStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED'

export interface Feedback {
  _id?: string
  complaint: string
  filedBy: string
  type: FeedbackType
  reason: string
  description?: string | null
  status: FeedbackStatus
  resolutionNotes?: string | null
  reviewedBy?: string | null
  reviewedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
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
