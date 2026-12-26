import { useAuthStore } from '../../stores/auth'
import type {
  Complaint,
  ComplaintFilters,
  CreateComplaintInput,
  Department,
  DepartmentCategory,
  PaginatedComplaints,
  UpdateComplaintInput,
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

export const complaintsApi = {
  // GET /api/complaints — public
  listComplaints: async (filters?: ComplaintFilters): Promise<PaginatedComplaints> => {
    const params = new URLSearchParams()
    if (filters?.status) params.set('status', filters.status)
    if (filters?.severity) params.set('severity', filters.severity)
    if (filters?.department) params.set('department', filters.department)
    if (filters?.category) params.set('category', filters.category)
    if (filters?.citizenId) params.set('citizenId', filters.citizenId)
    if (filters?.search) params.set('search', filters.search)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await fetch(`${API_BASE}/complaints?${params.toString()}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: PaginatedComplaints }>(res)
    return data.data
  },

  // GET /api/complaints/:id — public
  getComplaint: async (id: string): Promise<Complaint> => {
    const res = await fetch(`${API_BASE}/complaints/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Complaint }>(res)
    return data.data
  },

  // POST /api/complaints — citizen submit (authenticated)
  createComplaint: async (input: CreateComplaintInput): Promise<Complaint> => {
    const res = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Complaint }>(res)
    return data.data
  },

  // GET /api/departments — public (reused for complaint department dropdown)
  listDepartments: async (): Promise<Department[]> => {
    const res = await fetch(`${API_BASE}/departments`)
    const data = await handleResponse<{ data: { departments: Department[] } }>(res)
    return data.data.departments
  },

  // GET /api/departments/categories — public (reused for complaint category dropdown)
  listCategories: async (): Promise<DepartmentCategory[]> => {
    const res = await fetch(`${API_BASE}/departments/categories`)
    const data = await handleResponse<{ data: DepartmentCategory[] }>(res)
    return data.data
  },

  // PUT /api/complaints/:id — AUTHORITY/HIGHER_AUTHORITY
  updateComplaint: async (
    id: string,
    input: UpdateComplaintInput,
  ): Promise<Complaint> => {
    const res = await fetch(`${API_BASE}/complaints/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Complaint }>(res)
    return data.data
  },

  // DELETE /api/complaints/:id — AUTHORITY/HIGHER_AUTHORITY
  deleteComplaint: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/complaints/${id}`, {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },

  // POST /api/complaints/:id/duplicate — AUTHORITY/HIGHER_AUTHORITY
  markAsDuplicate: async (
    id: string,
    originalComplaintId: string,
  ): Promise<Complaint> => {
    const res = await fetch(`${API_BASE}/complaints/${id}/duplicate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ originalComplaintId }),
    })
    const data = await handleResponse<{ data: Complaint }>(res)
    return data.data
  },
}
