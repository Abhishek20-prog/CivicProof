import { z } from 'zod'

export const createComplaintSchema = z.object({
  department: z.string().min(1, 'Department ID is required'),
  category: z.string().min(1, 'Category ID is required'),
  description: z
    .string()
    .min(10, 'Complaint description must be at least 10 characters')
    .max(2000, 'Complaint description must be at most 2000 characters'),
  severity: z
    .enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
    .default('MEDIUM'),
  location: z
    .object({
      type: z.literal('Point'),
      coordinates: z
        .tuple([z.number(), z.number()])
        .refine(
          ([lon, lat]) => lon >= -180 && lon <= 180 && lat >= -90 && lat <= 90,
          { message: 'Invalid coordinates' },
        ),
      address: z.string().optional(),
    })
    .optional(),
  evidenceUrls: z.array(z.string().url()).optional().default([]),
})

export const updateComplaintSchema = z.object({
  status: z
    .enum([
      'PENDING',
      'ACKNOWLEDGED',
      'ASSIGNED',
      'IN_PROGRESS',
      'RESOLVED',
      'REJECTED',
      'CLOSED',
    ])
    .optional(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  resolutionNotes: z.string().optional(),
  evidenceUrls: z.array(z.string().url()).optional(),
})

export const complaintIdParamSchema = z.object({
  id: z.string().min(1, 'Complaint ID is required'),
})

export const complaintFiltersSchema = z
  .object({
    status: z
      .enum([
        'PENDING',
        'ACKNOWLEDGED',
        'ASSIGNED',
        'IN_PROGRESS',
        'RESOLVED',
        'REJECTED',
        'CLOSED',
      ])
      .optional(),
    severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    department: z.string().optional(),
    category: z.string().optional(),
    citizenId: z.string().optional(),
    search: z.string().optional(),
    page: z
      .string()
      .regex(/^\d+$/)
      .transform((val) => Number(val))
      .optional(),
    limit: z
      .string()
      .regex(/^\d+$/)
      .transform((val) => Number(val))
      .optional(),
  })
  .optional()

export type CreateComplaintInput = z.infer<typeof createComplaintSchema>
export type UpdateComplaintInput = z.infer<typeof updateComplaintSchema>
export type ComplaintIdParam = z.infer<typeof complaintIdParamSchema>
export type ComplaintFiltersInput = z.infer<typeof complaintFiltersSchema>
