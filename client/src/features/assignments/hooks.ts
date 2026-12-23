import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query'
import type {
  Assignment,
  AssignmentFilters,
  PaginatedAssignments,
  UpdateAssignmentInput,
} from './types'
import { assignmentsApi } from './api'

const ALL_KEYS = ['assignments'] as const

export const assignmentsKeys = {
  all: ALL_KEYS,
  list: (filters?: AssignmentFilters) =>
    [...ALL_KEYS, 'list', filters] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
}

export const useAssignments = (
  filters?: AssignmentFilters,
  options?: Omit<
    UseQueryOptions<PaginatedAssignments, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<PaginatedAssignments, Error>({
    queryKey: assignmentsKeys.list(filters),
    queryFn: () => assignmentsApi.listAssignments(filters),
    ...options,
  })
}

export const useAssignment = (
  id: string,
  options?: Omit<UseQueryOptions<Assignment, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<Assignment, Error>({
    queryKey: assignmentsKeys.detail(id),
    queryFn: () => assignmentsApi.getAssignment(id),
    enabled: !!id,
    ...options,
  })
}

export const useCreateAssignment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: assignmentsApi.createAssignment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assignmentsKeys.all })
    },
  })
}

export const useUpdateAssignment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateAssignmentInput
    }) => assignmentsApi.updateAssignment(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: assignmentsKeys.all })
      queryClient.invalidateQueries({
        queryKey: assignmentsKeys.detail(data.id),
      })
    },
  })
}

export const useDeleteAssignment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: assignmentsApi.deleteAssignment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assignmentsKeys.all })
    },
  })
}
