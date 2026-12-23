import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query'
import type {
  Department,
  DepartmentCategory,
  DepartmentFilters,
  PaginatedDepartments,
  UpdateDepartmentInput,
  UpdateCategoryInput,
} from './types'
import { departmentsApi } from './api'

const ALL_KEYS = ['departments'] as const

export const departmentsKeys = {
  all: ALL_KEYS,
  list: (filters?: DepartmentFilters) =>
    [...ALL_KEYS, 'list', filters] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
  categories: [...ALL_KEYS, 'categories'] as const,
  categoryDetail: (id: string) => [...ALL_KEYS, 'category', id] as const,
}

export const useDepartments = (
  filters?: DepartmentFilters,
  options?: Omit<
    UseQueryOptions<PaginatedDepartments, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<PaginatedDepartments, Error>({
    queryKey: departmentsKeys.list(filters),
    queryFn: () => departmentsApi.listDepartments(filters),
    ...options,
  })
}

export const useDepartment = (
  id: string,
  options?: Omit<
    UseQueryOptions<Department, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<Department, Error>({
    queryKey: departmentsKeys.detail(id),
    queryFn: () => departmentsApi.getDepartment(id),
    enabled: !!id,
    ...options,
  })
}

export const useCategories = (
  options?: Omit<
    UseQueryOptions<DepartmentCategory[], Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<DepartmentCategory[], Error>({
    queryKey: departmentsKeys.categories,
    queryFn: departmentsApi.listCategories,
    ...options,
  })
}

export const useCategory = (
  id: string,
  options?: Omit<
    UseQueryOptions<DepartmentCategory, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<DepartmentCategory, Error>({
    queryKey: departmentsKeys.categoryDetail(id),
    queryFn: () => departmentsApi.getCategory(id),
    enabled: !!id,
    ...options,
  })
}

export const useCreateDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: departmentsApi.createDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentsKeys.all })
    },
  })
}

export const useUpdateDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateDepartmentInput
    }) => departmentsApi.updateDepartment(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: departmentsKeys.all })
      queryClient.invalidateQueries({
        queryKey: departmentsKeys.detail(data.id),
      })
    },
  })
}

export const useDeleteDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: departmentsApi.deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentsKeys.all })
    },
  })
}

export const useCreateCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: departmentsApi.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentsKeys.all })
    },
  })
}

export const useUpdateCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateCategoryInput
    }) => departmentsApi.updateCategory(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: departmentsKeys.all })
      queryClient.invalidateQueries({
        queryKey: departmentsKeys.categoryDetail(data.id),
      })
    },
  })
}

export const useDeleteCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: departmentsApi.deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentsKeys.all })
    },
  })
}
