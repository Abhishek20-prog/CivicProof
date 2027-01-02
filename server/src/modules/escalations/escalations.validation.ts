import { z } from 'zod'

export const createEscalationSchema = z.object({
  complaintId: z.string().min(1, 'Complaint ID is required'),
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
  description: z.string().max(2000).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
  escalatedTo: z.string().optional(),
})

export const updateEscalationSchema = z.object({
  reason: z.string().min(10).optional(),
  description: z.string().max(2000).optional().nullable(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  status: z.enum(['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']).optional(),
  resolutionNotes: z.string().optional().nullable(),
})

export const escalationIdParamSchema = z.object({
  id: z.string().min(1, 'Escalation ID is required'),
})

export const escalationFiltersSchema = z
  .object({
    complaintId: z.string().optional(),
    raisedBy: z.string().optional(),
    status: z.enum(['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    page: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
    limit: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
  })
  .optional()

export type CreateEscalationInput = z.infer<typeof createEscalationSchema>
export type UpdateEscalationInput = z.infer<typeof updateEscalationSchema>
export type EscalationIdParam = z.infer<typeof escalationIdParamSchema>
export type EscalationFiltersInput = z.infer<typeof escalationFiltersSchema>
