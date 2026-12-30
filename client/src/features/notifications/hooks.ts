import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query'
import type { PaginatedNotifications, NotificationFilters } from './types'
import { notificationsApi } from './api'

const ALL_KEYS = ['notifications'] as const

export const notificationsKeys = {
  all: ALL_KEYS,
  list: (filters?: NotificationFilters) =>
    [...ALL_KEYS, 'list', filters] as const,
  unreadCount: [...ALL_KEYS, 'unread-count'] as const,
}

export const useNotifications = (
  filters?: NotificationFilters,
  options?: Omit<
    UseQueryOptions<PaginatedNotifications, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<PaginatedNotifications, Error>({
    queryKey: notificationsKeys.list(filters),
    queryFn: () => notificationsApi.listNotifications(filters),
    ...options,
  })
}

export const useUnreadCount = (
  options?: Omit<UseQueryOptions<PaginatedNotifications, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<PaginatedNotifications, Error>({
    queryKey: notificationsKeys.unreadCount,
    queryFn: () => notificationsApi.listNotifications({ read: false }),
    ...options,
  })
}

export const useMarkRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all })
      queryClient.invalidateQueries({ queryKey: notificationsKeys.unreadCount })
    },
  })
}

export const useMarkAllRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all })
      queryClient.invalidateQueries({ queryKey: notificationsKeys.unreadCount })
    },
  })
}

export const useDeleteNotification = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => notificationsApi.deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all })
      queryClient.invalidateQueries({ queryKey: notificationsKeys.unreadCount })
    },
  })
}