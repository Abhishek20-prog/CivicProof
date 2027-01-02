import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query'
import type { Escalation, EscalationFilters, PaginatedEscalations, UpdateEscalationInput } from './types'
import { escalationApi } from './api'

const ALL_KEYS = ['escalations'] as const

export const escalationKeys = {
  all: ALL_KEYS,
  list: (filters?: EscalationFilters) => [...ALL_KEYS, 'list', filters] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
  byComplaint: (complaintId: string) => [...ALL_KEYS, 'by-complaint', complaintId] as const,
}

export const useEscalationList = (filters?: EscalationFilters, options?: Omit<UseQueryOptions<PaginatedEscalations, Error>, 'queryKey' | 'queryFn'>) => {
  return useQuery<PaginatedEscalations, Error>({
    queryKey: escalationKeys.list(filters),
    queryFn: () => escalationApi.listEscalations(filters),
    ...options,
  })
}

export const useEscalation = (id: string, options?: Omit<UseQueryOptions<Escalation, Error>, 'queryKey' | 'queryFn'>) => {
  return useQuery<Escalation, Error>({
    queryKey: escalationKeys.detail(id),
    queryFn: () => escalationApi.getEscalation(id),
    enabled: !!id,
    ...options,
  })
}

export const useEscalationsByComplaint = (complaintId: string, options?: Omit<UseQueryOptions<Escalation[], Error>, 'queryKey' | 'queryFn'>) => {
  return useQuery<Escalation[], Error>({
    queryKey: escalationKeys.byComplaint(complaintId),
    queryFn: () => escalationApi.getEscalationsByComplaint(complaintId),
    enabled: !!complaintId,
    ...options,
  })
}

export const useCreateEscalation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: escalationApi.createEscalation,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: escalationKeys.all })
      if (data.complaintId) {
        queryClient.invalidateQueries({ queryKey: escalationKeys.byComplaint(String(data.complaintId)) })
      }
    },
  })
}

export const useUpdateEscalation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEscalationInput }) => escalationApi.updateEscalation(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: escalationKeys.all })
      queryClient.invalidateQueries({ queryKey: escalationKeys.detail(data.id) })
      if (data.complaintId) {
        queryClient.invalidateQueries({ queryKey: escalationKeys.byComplaint(String(data.complaintId)) })
      }
    },
  })
}
