import { useAuthStore } from '../../stores/auth'
import type {
  Assignment,
  AssignmentFilters,
  CreateAssignmentInput,
  PaginatedAssignments,
  UpdateAssignmentInput,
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

export const assignmentsApi = {
  // GET /api/assignments — public
  listAssignments: async (
    filters?: AssignmentFilters,
  ): Promise<PaginatedAssignments> => {
    const params = new URLSearchParams()
    if (filters?.status) params.set('status', filters.status)
    if (filters?.assignedTo) params.set('assignedTo', filters.assignedTo)
    if (filters?.assignedBy) params.set('assignedBy', filters.assignedBy)
    if (filters?.complaintId) params.set('complaintId', filters.complaintId)
    if (filters?.departmentId) params.set('departmentId', filters.departmentId)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await fetch(`${API_BASE}/assignments?${params.toString()}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{
      data: PaginatedAssignments
    }>(res)
    return data.data
  },

  // GET /api/assignments/:id — public
  getAssignment: async (id: string): Promise<Assignment> => {
    const res = await fetch(`${API_BASE}/assignments/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Assignment }>(res)
    return data.data
  },

  // POST /api/assignments — HIGHER_AUTHORITY
  createAssignment: async (
    input: CreateAssignmentInput,
  ): Promise<Assignment> => {
    const res = await fetch(`${API_BASE}/assignments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Assignment }>(res)
    return data.data
  },

  // PUT /api/assignments/:id — HIGHER_AUTHORITY
  updateAssignment: async (
    id: string,
    input: UpdateAssignmentInput,
  ): Promise<Assignment> => {
    const res = await fetch(`${API_BASE}/assignments/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Assignment }>(res)
    return data.data
  },

  // DELETE /api/assignments/:id — HIGHER_AUTHORITY
  deleteAssignment: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/assignments/${id}`, {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },
}
