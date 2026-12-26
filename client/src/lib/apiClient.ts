import { useAuthStore } from '../stores/auth'

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').trim()
export const API_BASE = RAW_API_BASE.replace(/\/+$/, '')

export const buildApiUrl = (path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE}${normalizedPath}`
}

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: string
      message?: string
    }
    throw new Error(body.error || body.message || `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export const apiClient = {
  get: async <T>(path: string): Promise<T> => {
    const res = await fetch(buildApiUrl(path), {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    return handleResponse<T>(res)
  },

  post: async <T>(path: string, body?: unknown): Promise<T> => {
    const res = await fetch(buildApiUrl(path), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...useAuthStore.getState().getAuthHeader(),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    return handleResponse<T>(res)
  },

  put: async <T>(path: string, body?: unknown): Promise<T> => {
    const res = await fetch(buildApiUrl(path), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...useAuthStore.getState().getAuthHeader(),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    return handleResponse<T>(res)
  },

  delete: async (path: string): Promise<void> => {
    const res = await fetch(buildApiUrl(path), {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },
}
