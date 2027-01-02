import mongoose from 'mongoose'

export type SurveyStatus = 'DRAFT' | 'OPEN' | 'CLOSED' | 'EXPIRED'

export type SurveyResponseType = 'SATISFIED' | 'PARTIALLY_SATISFIED' | 'NOT_SATISFIED'

export interface ISurvey extends mongoose.Document {
  complaint: mongoose.Types.ObjectId
  createdBy: mongoose.Types.ObjectId
  locality: string
  title: string
  description?: string | null
  status: SurveyStatus
  eligibleParticipants: mongoose.Types.ObjectId[]
  minResponses: number
  expiresAt?: Date | null
  closedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export interface Survey {
  _id?: string
  complaint: string
  createdBy: string
  locality: string
  title: string
  description?: string | null
  status: SurveyStatus
  eligibleParticipants: string[]
  minResponses: number
  expiresAt?: Date | null
  closedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export interface ISurveyResponse extends mongoose.Document {
  survey: mongoose.Types.ObjectId
  respondent: mongoose.Types.ObjectId
  response: SurveyResponseType
  comment?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export interface SurveyResponse {
  _id?: string
  survey: string
  respondent: string
  response: SurveyResponseType
  comment?: string | null
  createdAt?: Date
  updatedAt?: Date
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