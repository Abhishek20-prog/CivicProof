import { apiClient } from '../../lib/apiClient'
import type { Survey, SurveyFilters, PaginatedSurveys, SurveyResponse, SurveyResults } from './types'

export interface CreateSurveyInput {
  complaintId: string
  title: string
  description?: string
  eligibleParticipants?: string[]
  minResponses?: number
  expiresAt?: string
  locality?: string
}

export interface UpdateSurveyInput {
  title?: string
  description?: string | null
  status?: 'DRAFT' | 'OPEN' | 'CLOSED' | 'EXPIRED'
  minResponses?: number
  expiresAt?: string | null
}

export interface RespondSurveyInput {
  response: 'SATISFIED' | 'PARTIALLY_SATISFIED' | 'NOT_SATISFIED'
  comment?: string
}

export const surveyApi = {
  listSurveys: async (filters?: SurveyFilters): Promise<PaginatedSurveys> => {
    const params = new URLSearchParams()
    if (filters?.complaintId) params.set('complaintId', filters.complaintId)
    if (filters?.status) params.set('status', filters.status)
    if (filters?.locality) params.set('locality', filters.locality)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await apiClient.get<{ data: PaginatedSurveys }>(`/surveys?${params.toString()}`)
    return res.data
  },

  getSurvey: async (id: string): Promise<Survey> => {
    const res = await apiClient.get<{ data: Survey }>(`/surveys/${id}`)
    return res.data
  },

  createSurvey: async (input: CreateSurveyInput): Promise<Survey> => {
    const res = await apiClient.post<{ data: Survey }>('/surveys', input)
    return res.data
  },

  updateSurvey: async (id: string, input: UpdateSurveyInput): Promise<Survey> => {
    const res = await apiClient.put<{ data: Survey }>(`/surveys/${id}`, input)
    return res.data
  },

  respond: async (id: string, input: RespondSurveyInput): Promise<SurveyResponse> => {
    const res = await apiClient.post<{ data: SurveyResponse }>(`/surveys/${id}/respond`, input)
    return res.data
  },

  getResponses: async (id: string): Promise<SurveyResponse[]> => {
    const res = await apiClient.get<{ data: SurveyResponse[] }>(`/surveys/${id}/responses`)
    return res.data
  },

  getResults: async (id: string): Promise<SurveyResults> => {
    const res = await apiClient.get<{ data: SurveyResults }>(`/surveys/${id}/results`)
    return res.data
  },
}