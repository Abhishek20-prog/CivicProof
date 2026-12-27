import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore, type User } from './auth'

const sampleUser: User = {
  id: 'u1',
  firebaseUid: 'fb-1',
  email: 'citizen@civicproof.test',
  role: 'CITIZEN',
  accountStatus: 'ACTIVE',
  verificationStatus: 'NONE',
  requestedRole: null,
}

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().logout()
  })

  it('sets auth state and persists to localStorage', () => {
    useAuthStore.getState().setAuth('token-123', sampleUser)

    expect(useAuthStore.getState().isAuthenticated()).toBe(true)
    expect(useAuthStore.getState().getAuthHeader()).toEqual({
      Authorization: 'Bearer token-123',
    })
    expect(useAuthStore.getState().hasRole('CITIZEN')).toBe(true)
    expect(useAuthStore.getState().hasRole(['AUTHORITY', 'CITIZEN'])).toBe(true)
    expect(useAuthStore.getState().hasRole('AUTHORITY')).toBe(false)
    expect(localStorage.getItem('civicproof_token')).toBe('token-123')
  })

  it('clears state and localStorage on logout', () => {
    useAuthStore.getState().setAuth('token-123', sampleUser)
    useAuthStore.getState().logout()

    expect(useAuthStore.getState().isAuthenticated()).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().getAuthHeader()).toEqual({})
    expect(localStorage.getItem('civicproof_token')).toBeNull()
  })

  it('hydrates valid data on initialize and clears corrupted JSON', () => {
    localStorage.setItem('civicproof_token', 'saved-token')
    localStorage.setItem('civicproof_user', JSON.stringify(sampleUser))

    useAuthStore.getState().initialize()
    expect(useAuthStore.getState().user?.email).toBe('citizen@civicproof.test')
    expect(useAuthStore.getState().token).toBe('saved-token')

    useAuthStore.getState().logout()
    localStorage.setItem('civicproof_token', 'bad-token')
    localStorage.setItem('civicproof_user', '{not-json')

    useAuthStore.getState().initialize()
    expect(useAuthStore.getState().user).toBeNull()
    expect(localStorage.getItem('civicproof_token')).toBeNull()
    expect(localStorage.getItem('civicproof_user')).toBeNull()
  })
})
