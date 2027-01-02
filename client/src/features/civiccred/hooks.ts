import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query'
import type {
  CivicCredFilters,
  CivicCredLeaderboard,
  CivicCredSummary,
  PaginatedTransactions,
} from './types'
import { civicCredApi } from './api'
import type { AdminAdjustInput } from './api'

const ALL_KEYS = ['civiccred'] as const

export const civicCredKeys = {
  all: ALL_KEYS,
  me: () => [...ALL_KEYS, 'me'] as const,
  transactions: (filters?: CivicCredFilters) => [...ALL_KEYS, 'transactions', filters] as const,
  public: (userId: string) => [...ALL_KEYS, 'public', userId] as const,
  leaderboard: (scope: string, period?: string) => [...ALL_KEYS, 'leaderboard', scope, period] as const,
  levels: () => [...ALL_KEYS, 'levels'] as const,
  badges: () => [...ALL_KEYS, 'badges'] as const,
}

export const useMyCivicCred = (options?: Omit<UseQueryOptions<CivicCredSummary, Error>, 'queryKey' | 'queryFn'>) => {
  return useQuery<CivicCredSummary, Error>({
    queryKey: civicCredKeys.me(),
    queryFn: () => civicCredApi.getMySummary(),
    ...options,
  })
}

export const useMyTransactions = (
  filters?: CivicCredFilters,
  options?: Omit<UseQueryOptions<PaginatedTransactions, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<PaginatedTransactions, Error>({
    queryKey: civicCredKeys.transactions(filters),
    queryFn: () => civicCredApi.getMyTransactions(filters),
    ...options,
  })
}

export const usePublicCivicCred = (
  userId: string,
  options?: Omit<UseQueryOptions<CivicCredSummary, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<CivicCredSummary, Error>({
    queryKey: civicCredKeys.public(userId),
    queryFn: () => civicCredApi.getPublicSummary(userId),
    enabled: !!userId,
    ...options,
  })
}

export const useLeaderboard = (
  scope: 'monthly' | 'lifetime' | 'locality',
  period?: string,
  limit?: number,
  options?: Omit<UseQueryOptions<CivicCredLeaderboard, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<CivicCredLeaderboard, Error>({
    queryKey: civicCredKeys.leaderboard(scope, period),
    queryFn: () => civicCredApi.getLeaderboard(scope, period, limit),
    ...options,
  })
}

export const useLevels = (
  options?: Omit<UseQueryOptions<import('./types').CivicCredLevel[], Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<import('./types').CivicCredLevel[], Error>({
    queryKey: civicCredKeys.levels(),
    queryFn: () => civicCredApi.getLevels(),
    ...options,
  })
}

export const useBadges = (
  options?: Omit<UseQueryOptions<import('./types').CivicCredBadge[], Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<import('./types').CivicCredBadge[], Error>({
    queryKey: civicCredKeys.badges(),
    queryFn: () => civicCredApi.getBadges(),
    ...options,
  })
}

export const useAdminAdjust = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AdminAdjustInput) => civicCredApi.adminAdjust(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: civicCredKeys.all })
    },
  })
}

export const useRecompute = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) => civicCredApi.recompute(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: civicCredKeys.all })
    },
  })
}
