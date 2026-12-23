import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query'
import type {
  Complaint,
  ComplaintFilters,
  Department,
  DepartmentCategory,
  PaginatedComplaints,
  UpdateComplaintInput,
} from './types'
import { complaintsApi } from './api'

const ALL_KEYS = ['complaints'] as const

export const complaintsKeys = {
  all: ALL_KEYS,
  list: (filters?: ComplaintFilters) => [...ALL_KEYS, 'list', filters] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
  departments: [...ALL_KEYS, 'departments'] as const,
  categories: [...ALL_KEYS, 'categories'] as const,
}

export const useComplaints = (
  filters?: ComplaintFilters,
  options?: Omit<
    UseQueryOptions<PaginatedComplaints, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<PaginatedComplaints, Error>({
    queryKey: complaintsKeys.list(filters),
    queryFn: () => complaintsApi.listComplaints(filters),
    ...options,
  })
}

export const useComplaint = (
  id: string,
  options?: Omit<
    UseQueryOptions<Complaint, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<Complaint, Error>({
    queryKey: complaintsKeys.detail(id),
    queryFn: () => complaintsApi.getComplaint(id),
    enabled: !!id,
    ...options,
  })
}

export const useCreateComplaint = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: complaintsApi.createComplaint,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complaintsKeys.all })
    },
  })
}

export const useUpdateComplaint = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateComplaintInput }) =>
      complaintsApi.updateComplaint(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: complaintsKeys.all })
      queryClient.invalidateQueries({ queryKey: complaintsKeys.detail(data.id) })
    },
  })
}

export const useDeleteComplaint = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: complaintsApi.deleteComplaint,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complaintsKeys.all })
    },
  })
}

export const useMarkAsDuplicate = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      originalComplaintId,
    }: {
      id: string
      originalComplaintId: string
    }) => complaintsApi.markAsDuplicate(id, originalComplaintId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complaintsKeys.all })
    },
  })
}

export const useDepartments = (
  options?: Omit<UseQueryOptions<Department[], Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<Department[], Error>({
    queryKey: complaintsKeys.departments,
    queryFn: complaintsApi.listDepartments,
    ...options,
  })
}

export const useCategories = (
  options?: Omit<UseQueryOptions<DepartmentCategory[], Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<DepartmentCategory[], Error>({
    queryKey: complaintsKeys.categories,
    queryFn: complaintsApi.listCategories,
    ...options,
  })
}
