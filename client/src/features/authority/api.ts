import { useAuthStore } from '../../stores/auth'
import type {
  Authority,
  AuthorityFilters,
  CreateAuthorityInput,
  PaginatedAuthorities,
  UpdateAuthorityInput,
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

export const authorityApi = {
  // GET /api/authority — public
  listAuthorities: async (
    filters?: AuthorityFilters,
  ): Promise<PaginatedAuthorities> => {
    const params = new URLSearchParams()
    if (filters?.isActive !== undefined) params.set('isActive', String(filters.isActive))
    if (filters?.department) params.set('department', filters.department)
    if (filters?.userId) params.set('userId', filters.userId)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await fetch(`${API_BASE}/authority?${params.toString()}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{
      data: PaginatedAuthorities
    }>(res)
    return data.data
  },

  // GET /api/authority/:id — public
  getAuthority: async (id: string): Promise<Authority> => {
    const res = await fetch(`${API_BASE}/authority/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Authority }>(res)
    return data.data
  },

  // POST /api/authority — HIGHER_AUTHORITY
  createAuthority: async (
    input: CreateAuthorityInput,
  ): Promise<Authority> => {
    const res = await fetch(`${API_BASE}/authority`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Authority }>(res)
    return data.data
  },

  // PUT /api/authority/:id — HIGHER_AUTHORITY
  updateAuthority: async (
    id: string,
    input: UpdateAuthorityInput,
  ): Promise<Authority> => {
    const res = await fetch(`${API_BASE}/authority/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Authority }>(res)
    return data.data
  },

  // DELETE /api/authority/:id — HIGHER_AUTHORITY
  deleteAuthority: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/authority/${id}`, {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },
}
