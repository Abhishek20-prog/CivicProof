export type SurveyStatus = 'DRAFT' | 'OPEN' | 'CLOSED' | 'EXPIRED'
export type SurveyResponseType = 'SATISFIED' | 'PARTIALLY_SATISFIED' | 'NOT_SATISFIED'

export interface Survey {
  _id?: string
  id?: string
  complaint: string
  createdBy: string
  locality: string
  title: string
  description?: string | null
  status: SurveyStatus
  eligibleParticipants: string[]
  minResponses: number
  expiresAt?: string | null
  closedAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface SurveyResponse {
  _id?: string
  id?: string
  survey: string
  respondent: string
  response: SurveyResponseType
  comment?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface SurveyFilters {
  complaintId?: string
  status?: SurveyStatus
  locality?: string
  page?: number
  limit?: number
}

export interface PaginatedSurveys {
  surveys: Survey[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface SurveyResults {
  surveyId: string
  totalResponses: number
  minResponses: number
  isValid: boolean
  satisfied: number
  partiallySatisfied: number
  notSatisfied: number
  satisfactionScore: number
}