import { useAuthStore } from '../../stores/auth'
import type {
  Evidence,
  EvidenceFilters,
  PaginatedEvidence,
  UploadEvidenceInput,
  PrivacyScreeningInput,
} from './types'

const API_BASE = '/api'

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

export const evidenceApi = {
  // GET /api/evidence — public
  listEvidence: async (
    filters?: EvidenceFilters,
  ): Promise<PaginatedEvidence> => {
    const params = new URLSearchParams()
    if (filters?.complaintId) params.set('complaintId', filters.complaintId)
    if (filters?.uploadedBy) params.set('uploadedBy', filters.uploadedBy)
    if (filters?.privacyScreeningStatus)
      params.set('privacyScreeningStatus', filters.privacyScreeningStatus)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await fetch(`${API_BASE}/evidence?${params.toString()}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{
      data: PaginatedEvidence
    }>(res)
    return data.data
  },

  // GET /api/evidence/complaint/:complaintId — public
  getEvidenceByComplaint: async (
    complaintId: string,
  ): Promise<Evidence[]> => {
    const res = await fetch(`${API_BASE}/evidence/complaint/${complaintId}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Evidence[] }>(res)
    return data.data
  },

  // GET /api/evidence/:id — public
  getEvidence: async (id: string): Promise<Evidence> => {
    const res = await fetch(`${API_BASE}/evidence/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Evidence }>(res)
    return data.data
  },

  // POST /api/evidence — authenticated (any role)
  uploadEvidence: async (
    input: UploadEvidenceInput,
  ): Promise<Evidence> => {
    const res = await fetch(`${API_BASE}/evidence`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Evidence }>(res)
    return data.data
  },

  // PUT /api/evidence/:id/privacy-screening — AUTHORITY / HIGHER_AUTHORITY
  runPrivacyScreening: async (
    id: string,
    input: PrivacyScreeningInput,
  ): Promise<Evidence> => {
    const res = await fetch(`${API_BASE}/evidence/${id}/privacy-screening`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Evidence }>(res)
    return data.data
  },

  // DELETE /api/evidence/:id — authenticated
  deleteEvidence: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/evidence/${id}`, {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },
}
