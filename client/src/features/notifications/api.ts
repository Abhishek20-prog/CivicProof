import { useAuthStore } from '../../stores/auth'
import type {
  PaginatedNotifications,
  NotificationFilters,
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

export interface ListNotificationsParams extends NotificationFilters {
  page?: number
  limit?: number
}

export const notificationsApi = {
  listNotifications: async (
    params?: ListNotificationsParams,
  ): Promise<PaginatedNotifications> => {
    const searchParams = new URLSearchParams()
    if (params?.read !== undefined) {
      searchParams.set('read', String(params.read))
    }
    if (params?.page !== undefined) {
      searchParams.set('page', String(params.page))
    }
    if (params?.limit !== undefined) {
      searchParams.set('limit', String(params.limit))
    }

    const qs = searchParams.toString()
    const res = await fetch(
      `${API_BASE}/notifications${qs ? `?${qs}` : ''}`,
      {
        headers: useAuthStore.getState().getAuthHeader(),
      },
    )
    const data = await handleResponse<{ data: PaginatedNotifications }>(res)
    return data.data
  },

  markNotificationRead: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'POST',
      headers: getAuthHeaders(),
    })
    await handleResponse<{ success: boolean }>(res)
  },

  markAllRead: async (): Promise<void> => {
    const res = await fetch(`${API_BASE}/notifications/mark-all-read`, {
      method: 'POST',
      headers: getAuthHeaders(),
    })
    await handleResponse<{ success: boolean }>(res)
  },

  deleteNotification: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/notifications/${id}`, {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ success: boolean }>(res)
  },
}