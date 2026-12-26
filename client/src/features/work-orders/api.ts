import { useAuthStore } from '../../stores/auth'
import type {
  WorkOrder,
  WorkOrderFilters,
  CreateWorkOrderInput,
  PaginatedWorkOrders,
  UpdateWorkOrderInput,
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

export const workOrdersApi = {
  // GET /api/work-orders — public
  listWorkOrders: async (
    filters?: WorkOrderFilters,
  ): Promise<PaginatedWorkOrders> => {
    const params = new URLSearchParams()
    if (filters?.status) params.set('status', filters.status)
    if (filters?.assignedTo) params.set('assignedTo', filters.assignedTo)
    if (filters?.assignedBy) params.set('assignedBy', filters.assignedBy)
    if (filters?.complaintId) params.set('complaintId', filters.complaintId)
    if (filters?.assignmentId) params.set('assignmentId', filters.assignmentId)
    if (filters?.departmentId) params.set('departmentId', filters.departmentId)
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await fetch(`${API_BASE}/work-orders?${params.toString()}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{
      data: PaginatedWorkOrders
    }>(res)
    return data.data
  },

  // GET /api/work-orders/:id — public
  getWorkOrder: async (id: string): Promise<WorkOrder> => {
    const res = await fetch(`${API_BASE}/work-orders/${id}`, {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    const data = await handleResponse<{ data: WorkOrder }>(res)
    return data.data
  },

  // POST /api/work-orders — HIGHER_AUTHORITY
  createWorkOrder: async (
    input: CreateWorkOrderInput,
  ): Promise<WorkOrder> => {
    const res = await fetch(`${API_BASE}/work-orders`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: WorkOrder }>(res)
    return data.data
  },

  // PUT /api/work-orders/:id — HIGHER_AUTHORITY
  updateWorkOrder: async (
    id: string,
    input: UpdateWorkOrderInput,
  ): Promise<WorkOrder> => {
    const res = await fetch(`${API_BASE}/work-orders/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    })
    const data = await handleResponse<{ data: WorkOrder }>(res)
    return data.data
  },

  // DELETE /api/work-orders/:id — HIGHER_AUTHORITY
  deleteWorkOrder: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/work-orders/${id}`, {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },
}
