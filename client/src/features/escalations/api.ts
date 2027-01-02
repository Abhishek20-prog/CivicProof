import { useAuthStore } from '../../stores/auth'
import type { Escalation, EscalationFilters, CreateEscalationInput, UpdateEscalationInput, PaginatedEscalations } from './types'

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

export const escalationApi = {
  listEscalations: async (filters?: EscalationFilters): Promise<PaginatedEscalations> => {
    const params = new URLSearchParams()
    if (filters?.complaintId) params.set('complaintId', filters.complaintId)
    if (filters?.raisedBy) params.set('raisedBy', filters.raisedBy)
    if (filters?.status) params.set('status', filters.status)
    if (filters?.priority) params.set('priority', filters.priority)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await fetch(`${API_BASE}/escalations?${params.toString()}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: PaginatedEscalations }>(res)
    return data.data
  },

  getEscalationsByComplaint: async (complaintId: string): Promise<Escalation[]> => {
    const res = await fetch(`${API_BASE}/escalations/complaint/${complaintId}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Escalation[] }>(res)
    return data.data
  },

  getEscalation: async (id: string): Promise<Escalation> => {
    const res = await fetch(`${API_BASE}/escalations/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Escalation }>(res)
    return data.data
  },

  createEscalation: async (input: CreateEscalationInput): Promise<Escalation> => {
    const res = await fetch(`${API_BASE}/escalations`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Escalation }>(res)
    return data.data
  },

  updateEscalation: async (id: string, input: UpdateEscalationInput): Promise<Escalation> => {
    const res = await fetch(`${API_BASE}/escalations/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Escalation }>(res)
    return data.data
  },
}
