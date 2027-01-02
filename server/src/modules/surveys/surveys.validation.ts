import { z } from 'zod'

export const createSurveySchema = z.object({
  complaintId: z.string().min(1),
  title: z.string().min(3).max(200),
  description: z.string().max(2000).optional(),
  eligibleParticipants: z.array(z.string().min(1)).default([]),
  minResponses: z.number().int().min(1).default(1),
  expiresAt: z.string().datetime().optional(),
  locality: z.string().trim().min(1).default('Delhi NCR'),
})

export const updateSurveySchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  status: z.enum(['DRAFT', 'OPEN', 'CLOSED', 'EXPIRED']).optional(),
  minResponses: z.number().int().min(1).optional(),
  expiresAt: z.string().datetime().optional().nullable(),
})

export const respondSurveySchema = z.object({
  response: z.enum(['SATISFIED', 'PARTIALLY_SATISFIED', 'NOT_SATISFIED']),
  comment: z.string().max(2000).optional(),
})

export const surveyFiltersSchema = z
  .object({
    complaintId: z.string().optional(),
    status: z.enum(['DRAFT', 'OPEN', 'CLOSED', 'EXPIRED']).optional(),
    locality: z.string().optional(),
    page: z.string().regex(/^\d+$/).transform((v) => Number(v)).optional(),
    limit: z.string().regex(/^\d+$/).transform((v) => Number(v)).optional(),
  })
  .optional()

export const surveyIdParamSchema = z.object({ id: z.string().min(1) })

export type CreateSurveyInput = z.infer<typeof createSurveySchema>
export type UpdateSurveyInput = z.infer<typeof updateSurveySchema>
export type RespondSurveyInput = z.infer<typeof respondSurveySchema>
export type SurveyFiltersInput = z.infer<typeof surveyFiltersSchema>