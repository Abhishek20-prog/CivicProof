import { useAuthStore } from '../../stores/auth'
import type {
  Feedback,
  FeedbackFilters,
  PaginatedFeedback,
  CreateFeedbackInput,
  UpdateFeedbackInput,
  ReviewFeedbackInput,
} from './types'

import { API_BASE } from '../../lib/apiClient'

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || body.message || `Request failed: ${res.status}`)
  }
  return res.json()
}

const getAuthHeaders = () => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  const authHeader = useAuthStore.getState().getAuthHeader()
  if (authHeader.Authorization) {
    headers['Authorization'] = authHeader.Authorization
  }
  return headers
}

export const feedbackApi = {
  // GET /api/feedback — list with filters
  listFeedback: async (filters?: FeedbackFilters): Promise<PaginatedFeedback> => {
    const params = new URLSearchParams()
    if (filters?.complaintId) params.set('complaintId', filters.complaintId)
    if (filters?.filedBy) params.set('filedBy', filters.filedBy)
    if (filters?.status) params.set('status', filters.status)
    if (filters?.type) params.set('type', filters.type)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await fetch(`${API_BASE}/feedback?${params.toString()}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: PaginatedFeedback }>(res)
    return data.data
  },

  // GET /api/feedback/complaint/:complaintId
  getFeedbackByComplaint: async (complaintId: string): Promise<Feedback[]> => {
    const res = await fetch(`${API_BASE}/feedback/complaint/${complaintId}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Feedback[] }>(res)
    return data.data
  },

  // GET /api/feedback/:id
  getFeedback: async (id: string): Promise<Feedback> => {
    const res = await fetch(`${API_BASE}/feedback/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Feedback }>(res)
    return data.data
  },

  // POST /api/feedback
  createFeedback: async (input: CreateFeedbackInput): Promise<Feedback> => {
    const res = await fetch(`${API_BASE}/feedback`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Feedback }>(res)
    return data.data
  },

  // PUT /api/feedback/:id
  updateFeedback: async (
    id: string,
    input: UpdateFeedbackInput,
  ): Promise<Feedback> => {
    const res = await fetch(`${API_BASE}/feedback/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Feedback }>(res)
    return data.data
  },

  // POST /api/feedback/:id/review — authority only
  reviewFeedback: async (
    id: string,
    input: ReviewFeedbackInput,
  ): Promise<Feedback> => {
    const res = await fetch(`${API_BASE}/feedback/${id}/review`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Feedback }>(res)
    return data.data
  },
}
