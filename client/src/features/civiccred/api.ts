import { apiClient } from '../../lib/apiClient'
import type {
  CivicCredFilters,
  CivicCredLeaderboard,
  CivicCredSummary,
  PaginatedTransactions,
} from './types'
import type { CivicCredLevel, CivicCredBadge } from './types'

export interface AdminAdjustInput {
  userId: string
  points: number
  reason: string
  activityType?: string
  referenceType?: string
  referenceId?: string
}

export interface AdminAdjustResponse {
  summary: CivicCredSummary
}

export interface RecomputeResponse {
  summary: CivicCredSummary
}

export const civicCredApi = {
  getMySummary: async (): Promise<CivicCredSummary> => {
    const res = await apiClient.get<{ data: CivicCredSummary }>('/civiccred/me')
    return res.data
  },

  getMyTransactions: async (
    filters?: CivicCredFilters,
  ): Promise<PaginatedTransactions> => {
    const params = new URLSearchParams()
    if (filters?.page !== undefined) params.set('page', String(filters.page))
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit))

    const res = await apiClient.get<{ data: PaginatedTransactions }>(
      `/civiccred/me/transactions?${params.toString()}`,
    )
    return res.data
  },

  getPublicSummary: async (userId: string): Promise<CivicCredSummary> => {
    const res = await apiClient.get<{ data: CivicCredSummary }>(
      `/civiccred/users/${userId}`,
    )
    return res.data
  },

  getLeaderboard: async (
    scope: 'monthly' | 'lifetime' | 'locality',
    period?: string,
    limit?: number,
  ): Promise<CivicCredLeaderboard> => {
    const params = new URLSearchParams({ scope })
    if (period) params.set('period', period)
    if (limit !== undefined) params.set('limit', String(limit))

    const res = await apiClient.get<{ data: CivicCredLeaderboard }>(
      `/civiccred/leaderboard?${params.toString()}`,
    )
    return res.data
  },

  getLevels: async (): Promise<CivicCredLevel[]> => {
    const res = await apiClient.get<{ data: CivicCredLevel[] }>('/civiccred/levels')
    return res.data
  },

  getBadges: async (): Promise<CivicCredBadge[]> => {
    const res = await apiClient.get<{ data: CivicCredBadge[] }>('/civiccred/badges')
    return res.data
  },

  adminAdjust: async (input: AdminAdjustInput): Promise<AdminAdjustResponse> => {
    const res = await apiClient.post<{ data: AdminAdjustResponse }>('/civiccred/admin/adjust', input)
    return res.data
  },

  recompute: async (userId: string): Promise<RecomputeResponse> => {
    const res = await apiClient.post<{ data: RecomputeResponse }>(
      `/civiccred/admin/recompute/${userId}`,
    )
    return res.data
  },
}
