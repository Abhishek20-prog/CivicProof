import { z } from 'zod'

export const rieScoreComputeSchema = z.object({
  complaintId: z.string().min(1, 'Complaint ID is required'),
  evidenceCount: z.number().int().nonnegative().default(0),
  hasLocation: z.boolean().default(false),
  hasDescription: z.boolean().default(true),
  authorityConfirmed: z.boolean().default(false),
  citizenConfirmed: z.boolean().default(false),
  hasSurvey: z.boolean().default(false),
  satisfied: z.boolean().default(false),
  rating: z.number().min(1).max(5).optional(),
})

export const rieIdParamSchema = z.object({
  id: z.string().min(1, 'Resolution Integrity ID is required'),
})

export const rieComplaintParamSchema = z.object({
  complaintId: z.string().min(1, 'Complaint ID is required'),
})

export const rieVerifySchema = z.object({
  force: z.boolean().optional(),
})

export type RieScoreComputeInput = z.infer<typeof rieScoreComputeSchema>
export type RieIdParam = z.infer<typeof rieIdParamSchema>
export type RieComplaintParam = z.infer<typeof rieComplaintParamSchema>
export type RieVerifyInput = z.infer<typeof rieVerifySchema>
