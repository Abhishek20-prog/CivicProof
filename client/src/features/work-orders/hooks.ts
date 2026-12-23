import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query'
import type {
  WorkOrder,
  WorkOrderFilters,
  PaginatedWorkOrders,
  UpdateWorkOrderInput,
} from './types'
import { workOrdersApi } from './api'

const ALL_KEYS = ['work-orders'] as const

export const workOrdersKeys = {
  all: ALL_KEYS,
  list: (filters?: WorkOrderFilters) =>
    [...ALL_KEYS, 'list', filters] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
}

export const useWorkOrders = (
  filters?: WorkOrderFilters,
  options?: Omit<
    UseQueryOptions<PaginatedWorkOrders, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<PaginatedWorkOrders, Error>({
    queryKey: workOrdersKeys.list(filters),
    queryFn: () => workOrdersApi.listWorkOrders(filters),
    ...options,
  })
}

export const useWorkOrder = (
  id: string,
  options?: Omit<UseQueryOptions<WorkOrder, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<WorkOrder, Error>({
    queryKey: workOrdersKeys.detail(id),
    queryFn: () => workOrdersApi.getWorkOrder(id),
    enabled: !!id,
    ...options,
  })
}

export const useCreateWorkOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: workOrdersApi.createWorkOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workOrdersKeys.all })
    },
  })
}

export const useUpdateWorkOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateWorkOrderInput
    }) => workOrdersApi.updateWorkOrder(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: workOrdersKeys.all })
      queryClient.invalidateQueries({
        queryKey: workOrdersKeys.detail(data.id),
      })
    },
  })
}

export const useDeleteWorkOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: workOrdersApi.deleteWorkOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workOrdersKeys.all })
    },
  })
}
