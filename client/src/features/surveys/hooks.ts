import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query'
import type { Survey, SurveyFilters, PaginatedSurveys, SurveyResponse, SurveyResults } from './types'
import { surveyApi } from './api'
import type { CreateSurveyInput, UpdateSurveyInput, RespondSurveyInput } from './api'

const ALL_KEYS = ['surveys'] as const

export const surveyKeys = {
  all: ALL_KEYS,
  list: (filters?: SurveyFilters) => [...ALL_KEYS, 'list', filters] as const,
  detail: (id: string) => [...ALL_KEYS, 'detail', id] as const,
  responses: (id: string) => [...ALL_KEYS, 'responses', id] as const,
  results: (id: string) => [...ALL_KEYS, 'results', id] as const,
}

export const useSurveyList = (
  filters?: SurveyFilters,
  options?: Omit<UseQueryOptions<PaginatedSurveys, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<PaginatedSurveys, Error>({
    queryKey: surveyKeys.list(filters),
    queryFn: () => surveyApi.listSurveys(filters),
    ...options,
  })
}

export const useSurvey = (
  id: string,
  options?: Omit<UseQueryOptions<Survey, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<Survey, Error>({
    queryKey: surveyKeys.detail(id),
    queryFn: () => surveyApi.getSurvey(id),
    enabled: !!id,
    ...options,
  })
}

export const useSurveyResponses = (
  id: string,
  options?: Omit<UseQueryOptions<SurveyResponse[], Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<SurveyResponse[], Error>({
    queryKey: surveyKeys.responses(id),
    queryFn: () => surveyApi.getResponses(id),
    enabled: !!id,
    ...options,
  })
}

export const useSurveyResults = (
  id: string,
  options?: Omit<UseQueryOptions<SurveyResults, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<SurveyResults, Error>({
    queryKey: surveyKeys.results(id),
    queryFn: () => surveyApi.getResults(id),
    enabled: !!id,
    ...options,
  })
}

export const useCreateSurvey = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateSurveyInput) => surveyApi.createSurvey(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: surveyKeys.all })
    },
  })
}

export const useUpdateSurvey = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateSurveyInput }) =>
      surveyApi.updateSurvey(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: surveyKeys.all })
      if (data.id || data._id) {
        queryClient.invalidateQueries({ queryKey: surveyKeys.detail(data.id || data._id || '') })
      }
    },
  })
}

export const useRespondSurvey = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RespondSurveyInput }) =>
      surveyApi.respond(id, input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: surveyKeys.all })
      queryClient.invalidateQueries({ queryKey: surveyKeys.responses(variables.id) })
      queryClient.invalidateQueries({ queryKey: surveyKeys.results(variables.id) })
    },
  })
}