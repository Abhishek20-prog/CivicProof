import { z } from 'zod'

export const createFeedbackSchema = z.object({
  complaintId: z.string().min(1, 'Complaint ID is required'),
  type: z.enum(['CHALLENGE', 'DISPUTE', 'APPEAL']).default('CHALLENGE'),
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
  description: z.string().max(2000).optional(),
})

export const updateFeedbackSchema = z.object({
  type: z.enum(['CHALLENGE', 'DISPUTE', 'APPEAL']).optional(),
  reason: z.string().min(10, 'Reason must be at least 10 characters').optional(),
  description: z.string().max(2000).optional().nullable(),
})

export const reviewFeedbackSchema = z.object({
  status: z.enum(['RESOLVED', 'REJECTED']),
  resolutionNotes: z.string().optional().nullable(),
})

export const feedbackIdParamSchema = z.object({
  id: z.string().min(1, 'Feedback ID is required'),
})

export const feedbackFiltersSchema = z
  .object({
    complaintId: z.string().optional(),
    filedBy: z.string().optional(),
    status: z.enum(['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED']).optional(),
    type: z.enum(['CHALLENGE', 'DISPUTE', 'APPEAL']).optional(),
    page: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
    limit: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
  })
  .optional()

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>
export type UpdateFeedbackInput = z.infer<typeof updateFeedbackSchema>
export type ReviewFeedbackInput = z.infer<typeof reviewFeedbackSchema>
export type FeedbackIdParam = z.infer<typeof feedbackIdParamSchema>
export type FeedbackFiltersInput = z.infer<typeof feedbackFiltersSchema>
