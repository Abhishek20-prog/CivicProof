import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query'
import type {
  Authority,
  AuthorityFilters,
  PaginatedAuthorities,
  UpdateAuthorityInput,
} from './types'
import { authorityApi } from './api'

const ALL_KEYS = ['authority'] as const

export const authorityKeys = {
  all: ALL_KEYS,
  list: (filters?: AuthorityFilters) =>
    [...ALL_KEYS, 'list', filters] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
}

export const useAuthorities = (
  filters?: AuthorityFilters,
  options?: Omit<
    UseQueryOptions<PaginatedAuthorities, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<PaginatedAuthorities, Error>({
    queryKey: authorityKeys.list(filters),
    queryFn: () => authorityApi.listAuthorities(filters),
    ...options,
  })
}

export const useAuthority = (
  id: string,
  options?: Omit<UseQueryOptions<Authority, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<Authority, Error>({
    queryKey: authorityKeys.detail(id),
    queryFn: () => authorityApi.getAuthority(id),
    enabled: !!id,
    ...options,
  })
}

export const useCreateAuthority = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: authorityApi.createAuthority,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authorityKeys.all })
    },
  })
}

export const useUpdateAuthority = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateAuthorityInput
    }) => authorityApi.updateAuthority(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: authorityKeys.all })
      queryClient.invalidateQueries({
        queryKey: authorityKeys.detail(data.id),
      })
    },
  })
}

export const useDeleteAuthority = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: authorityApi.deleteAuthority,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authorityKeys.all })
    },
  })
}
