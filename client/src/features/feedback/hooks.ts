import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query'
import type {
  Feedback,
  FeedbackFilters,
  PaginatedFeedback,
  UpdateFeedbackInput,
  ReviewFeedbackInput,
} from './types'
import { feedbackApi } from './api'

const ALL_KEYS = ['feedback'] as const

export const feedbackKeys = {
  all: ALL_KEYS,
  list: (filters?: FeedbackFilters) => [...ALL_KEYS, 'list', filters] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
  byComplaint: (complaintId: string) =>
    [...ALL_KEYS, 'by-complaint', complaintId] as const,
}

export const useFeedbackList = (
  filters?: FeedbackFilters,
  options?: Omit<
    UseQueryOptions<PaginatedFeedback, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery<PaginatedFeedback, Error>({
    queryKey: feedbackKeys.list(filters),
    queryFn: () => feedbackApi.listFeedback(filters),
    ...options,
  })
}

export const useFeedback = (
  id: string,
  options?: Omit<UseQueryOptions<Feedback, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<Feedback, Error>({
    queryKey: feedbackKeys.detail(id),
    queryFn: () => feedbackApi.getFeedback(id),
    enabled: !!id,
    ...options,
  })
}

export const useFeedbackByComplaint = (
  complaintId: string,
  options?: Omit<UseQueryOptions<Feedback[], Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<Feedback[], Error>({
    queryKey: feedbackKeys.byComplaint(complaintId),
    queryFn: () => feedbackApi.getFeedbackByComplaint(complaintId),
    enabled: !!complaintId,
    ...options,
  })
}

export const useCreateFeedback = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: feedbackApi.createFeedback,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.all })
      if (data.complaintId) {
        queryClient.invalidateQueries({
          queryKey: feedbackKeys.byComplaint(String(data.complaintId)),
        })
      }
    },
  })
}

export const useUpdateFeedback = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateFeedbackInput }) =>
      feedbackApi.updateFeedback(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.all })
      queryClient.invalidateQueries({ queryKey: feedbackKeys.detail(data.id) })
      if (data.complaintId) {
        queryClient.invalidateQueries({
          queryKey: feedbackKeys.byComplaint(String(data.complaintId)),
        })
      }
    },
  })
}

export const useReviewFeedback = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReviewFeedbackInput }) =>
      feedbackApi.reviewFeedback(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.all })
      queryClient.invalidateQueries({ queryKey: feedbackKeys.detail(data.id) })
      if (data.complaintId) {
        queryClient.invalidateQueries({
          queryKey: feedbackKeys.byComplaint(String(data.complaintId)),
        })
      }
    },
  })
}
