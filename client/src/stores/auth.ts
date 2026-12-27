import { create } from 'zustand'

export type UserRole =
  | 'CITIZEN'
  | 'FIELD_WORKER'
  | 'SUPERVISOR'
  | 'AUTHORITY'
  | 'HIGHER_AUTHORITY'
  | 'PUBLIC_VISITOR'

export interface UserProfile {
  displayName?: string | null
  phoneNumber?: string | null
  photoURL?: string | null
}

export interface User {
  id: string
  firebaseUid: string
  email: string
  role: UserRole
  accountStatus: 'ACTIVE' | 'SUSPENDED' | 'PENDING'
  verificationStatus: 'NONE' | 'PENDING' | 'UNDER_REVIEW' | 'ADDITIONAL_INFO_REQUIRED' | 'APPROVED' | 'REJECTED'
  requestedRole: 'SUPERVISOR' | 'AUTHORITY' | null
  profile?: UserProfile
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  setAuth: (token: string, user: User) => void
  setUser: (user: User) => void
  setToken: (token: string) => void
  clearToken: () => void
  logout: () => void
  initialize: () => void
  getAuthHeader: () => { Authorization?: string }
  isAuthenticated: () => boolean
  hasRole: (roles: UserRole | UserRole[]) => boolean
}

const TOKEN_KEY = 'civicproof_token'
const USER_KEY = 'civicproof_user'

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,

  setAuth: (token, user) => {
    set({ user, token, isLoading: false })
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    }
  },

  setUser: (user) => {
    set({ user })
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    }
  },

  setToken: (token) => {
    set({ token })
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token)
    }
  },

  clearToken: () => {
    set({ token: null })
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY)
    }
  },

  logout: () => {
    set({ user: null, token: null, isLoading: false })
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    }
  },

  initialize: () => {
    if (typeof localStorage === 'undefined') return
    const token = localStorage.getItem(TOKEN_KEY)
    const userRaw = localStorage.getItem(USER_KEY)
    if (token && userRaw) {
      try {
        set({ token, user: JSON.parse(userRaw) })
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
      }
    }
  },

  getAuthHeader: () => {
    const state = get()
    let token = state.token
    if (!token && typeof localStorage !== 'undefined') {
      token = localStorage.getItem(TOKEN_KEY)
      if (token) {
        set({ token })
      }
    }
    return token ? { Authorization: `Bearer ${token}` } : {}
  },

  isAuthenticated: () => {
    const state = get()
    if (state.user && state.token) return true
    if (typeof localStorage !== 'undefined') {
      const token = localStorage.getItem(TOKEN_KEY)
      const userRaw = localStorage.getItem(USER_KEY)
      if (token && userRaw) {
        try {
          JSON.parse(userRaw)
          return true
        } catch {
          return false
        }
      }
    }
    return false
  },

  hasRole: (roles) => {
    const user = get().user
    if (!user) return false
    const allowed = Array.isArray(roles) ? roles : [roles]
    return allowed.includes(user.role)
  },
}))
