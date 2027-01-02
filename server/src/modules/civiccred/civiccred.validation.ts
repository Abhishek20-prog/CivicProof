import { z } from 'zod'

export const civicCredReversalSchema = z.object({
  activityId: z.string().min(1, 'Activity ID is required'),
  reason: z.string().min(10, 'Reversal reason must be at least 10 characters').max(500),
  adjustPoints: z.number().int().optional(),
})

export const civicCredFiltersSchema = z
  .object({
    page: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
    limit: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
    activityType: z.enum([
      'COMPLAINT_FILED',
      'COMPLAINT_VERIFIED',
      'EVIDENCE_SUBMITTED',
      'EVIDENCE_VERIFIED',
      'SURVEY_SUBMITTED',
      'SURVEY_WITH_EVIDENCE',
      'FOLLOW_UP',
      'RECURRING_ISSUE',
      'RESOLUTION_CONTRIBUTION',
      'REVERSAL',
      'ADMIN_ADJUSTMENT',
    ]).optional(),
  })
  .optional()

export const leaderboardQuerySchema = z
  .object({
    scope: z.enum(['monthly', 'lifetime', 'locality']).default('lifetime'),
    period: z.string().regex(/^\d{4}-\d{2}$/).optional(),
    limit: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
    excludeUserId: z.string().optional(),
  })
  .optional()

export const adminAdjustPointsSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  points: z.number().int().optional(),
  activityType: z.enum([
    'ADMIN_ADJUSTMENT',
    'REVERSAL',
    'COMPLAINT_FILED',
    'EVIDENCE_SUBMITTED',
    'SURVEY_SUBMITTED',
    'FOLLOW_UP',
    'RECURRING_ISSUE',
    'RESOLUTION_CONTRIBUTION',
  ]),
  referenceType: z.string().optional(),
  referenceId: z.string().optional(),
  reason: z.string().min(10, 'Reason must be at least 10 characters').max(500),
})

export type CivicCredReversalInput = z.infer<typeof civicCredReversalSchema>
export type CivicCredFiltersInput = z.infer<typeof civicCredFiltersSchema>
export type LeaderboardQuery = z.infer<typeof leaderboardQuerySchema>
export type AdminAdjustPointsInput = z.infer<typeof adminAdjustPointsSchema>