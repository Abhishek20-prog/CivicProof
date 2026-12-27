import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { complaintsApi } from './api'
import { useAuthStore } from '../../stores/auth'
import { buildApiUrl } from '../../lib/apiClient'

describe('complaintsApi', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().logout()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sends Authorization header on createComplaint and unwraps data', async () => {
    useAuthStore.getState().setAuth('jwt-abc', {
      id: 'u1',
      firebaseUid: 'fb-1',
      email: 'c@test.com',
      role: 'CITIZEN',
      accountStatus: 'ACTIVE',
      verificationStatus: 'NONE',
      requestedRole: null,
    })

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: { id: 'c1', description: 'Broken lamp post on 5th Ave' },
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const created = await complaintsApi.createComplaint({
      department: 'd1',
      category: 'cat1',
      description: 'Broken lamp post on 5th Ave',
    })

    expect(created.id).toBe('c1')
    expect(fetchMock).toHaveBeenCalledWith(
      buildApiUrl('/complaints'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          Authorization: 'Bearer jwt-abc',
        }),
      }),
    )
  })

  it('unwraps category list from API response wrapper', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: [{ id: 'cat1', name: 'Roads', slug: 'roads', isActive: true }],
        }),
      }),
    )

    const categories = await complaintsApi.listCategories()
    expect(categories).toHaveLength(1)
    expect(categories[0].name).toBe('Roads')
  })

  it('throws parsed server error message when request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Validation failed' }),
      }),
    )

    await expect(complaintsApi.listComplaints()).rejects.toThrow('Validation failed')
  })
})
