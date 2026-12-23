import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query'
import type {
  Evidence,
  EvidenceFilters,
  PaginatedEvidence,
  PrivacyScreeningInput,
} from './types'
import { evidenceApi } from './api'

const ALL_KEYS = ['evidence'] as const

export const evidenceKeys = {
  all: ALL_KEYS,
  list: (filters?: EvidenceFilters) =>
    [...ALL_KEYS, 'list', filters] as const,
  byComplaint: (complaintId: string) =>
    [...ALL_KEYS, 'complaint', complaintId] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
}

export const useEvidence = (
  filters?: EvidenceFilters,
  options?: Omit<
    UseQueryOptions<PaginatedEvidence, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<PaginatedEvidence, Error>({
    queryKey: evidenceKeys.list(filters),
    queryFn: () => evidenceApi.listEvidence(filters),
    ...options,
  })
}

export const useEvidenceByComplaint = (
  complaintId: string,
  options?: Omit<UseQueryOptions<Evidence[], Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<Evidence[], Error>({
    queryKey: evidenceKeys.byComplaint(complaintId),
    queryFn: () => evidenceApi.getEvidenceByComplaint(complaintId),
    enabled: !!complaintId,
    ...options,
  })
}

export const useEvidenceItem = (
  id: string,
  options?: Omit<UseQueryOptions<Evidence, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<Evidence, Error>({
    queryKey: evidenceKeys.detail(id),
    queryFn: () => evidenceApi.getEvidence(id),
    enabled: !!id,
    ...options,
  })
}

export const useUploadEvidence = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: evidenceApi.uploadEvidence,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: evidenceKeys.all })
      queryClient.invalidateQueries({
        queryKey: evidenceKeys.byComplaint(data.complaintId),
      })
    },
  })
}

export const usePrivacyScreening = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: PrivacyScreeningInput
    }) => evidenceApi.runPrivacyScreening(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: evidenceKeys.all })
      queryClient.invalidateQueries({
        queryKey: evidenceKeys.detail(data.id),
      })
      queryClient.invalidateQueries({
        queryKey: evidenceKeys.byComplaint(data.complaintId),
      })
    },
  })
}

export const useDeleteEvidence = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: evidenceApi.deleteEvidence,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: evidenceKeys.all })
    },
  })
}
