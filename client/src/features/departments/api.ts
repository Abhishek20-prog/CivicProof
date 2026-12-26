import { useAuthStore } from '../../stores/auth'
import type {
  Department,
  DepartmentCategory,
  DepartmentFilters,
  PaginatedDepartments,
  CreateDepartmentInput,
  UpdateDepartmentInput,
  CreateCategoryInput,
  UpdateCategoryInput,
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

export const departmentsApi = {
  // GET /api/departments — public
  listDepartments: async (
    filters?: DepartmentFilters,
  ): Promise<PaginatedDepartments> => {
    const params = new URLSearchParams()
    if (filters?.isActive !== undefined) params.set('isActive', String(filters.isActive))
    if (filters?.category) params.set('category', filters.category)
    if (filters?.search) params.set('search', filters.search)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await fetch(`${API_BASE}/departments?${params.toString()}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{
      data: PaginatedDepartments
    }>(res)
    return data.data
  },

  // GET /api/departments/categories — public
  listCategories: async (): Promise<DepartmentCategory[]> => {
    const res = await fetch(`${API_BASE}/departments/categories`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: DepartmentCategory[] }>(res)
    return data.data
  },

  // GET /api/departments/:id — public
  getDepartment: async (id: string): Promise<Department> => {
    const res = await fetch(`${API_BASE}/departments/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: Department }>(res)
    return data.data
  },

  // GET /api/departments/categories/:id — public
  getCategory: async (id: string): Promise<DepartmentCategory> => {
    const res = await fetch(`${API_BASE}/departments/categories/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: DepartmentCategory }>(res)
    return data.data
  },

  // POST /api/departments — AUTHORITY/HIGHER_AUTHORITY
  createDepartment: async (
    input: CreateDepartmentInput,
  ): Promise<Department> => {
    const res = await fetch(`${API_BASE}/departments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Department }>(res)
    return data.data
  },

  // PUT /api/departments/:id — AUTHORITY/HIGHER_AUTHORITY
  updateDepartment: async (
    id: string,
    input: UpdateDepartmentInput,
  ): Promise<Department> => {
    const res = await fetch(`${API_BASE}/departments/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: Department }>(res)
    return data.data
  },

  // DELETE /api/departments/:id — AUTHORITY/HIGHER_AUTHORITY
  deleteDepartment: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/departments/${id}`, {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },

  // POST /api/departments/categories — AUTHORITY/HIGHER_AUTHORITY
  createCategory: async (
    input: CreateCategoryInput,
  ): Promise<DepartmentCategory> => {
    const res = await fetch(`${API_BASE}/departments/categories`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: DepartmentCategory }>(res)
    return data.data
  },

  // PUT /api/departments/categories/:id — AUTHORITY/HIGHER_AUTHORITY
  updateCategory: async (
    id: string,
    input: UpdateCategoryInput,
  ): Promise<DepartmentCategory> => {
    const res = await fetch(`${API_BASE}/departments/categories/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: DepartmentCategory }>(res)
    return data.data
  },

  // DELETE /api/departments/categories/:id — AUTHORITY/HIGHER_AUTHORITY
  deleteCategory: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/departments/categories/${id}`, {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },
}
