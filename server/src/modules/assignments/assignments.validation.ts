import { z } from 'zod'

export const createAssignmentSchema = z.object({
  complaintId: z.string().min(1, 'Complaint ID is required'),
  assignedTo: z.string().min(1, 'Assignee user ID is required'),
  status: z
    .enum([
      'PENDING',
      'ASSIGNED',
      'IN_PROGRESS',
      'COMPLETED',
      'REASSIGNED',
      'CANCELLED',
    ])
    .optional(),
  notes: z.string().optional(),
  departmentId: z.string().optional(),
})

export const updateAssignmentSchema = z.object({
  status: z
    .enum([
      'PENDING',
      'ASSIGNED',
      'IN_PROGRESS',
      'COMPLETED',
      'REASSIGNED',
      'CANCELLED',
    ])
    .optional(),
  notes: z.string().optional(),
  assignedTo: z.string().optional(),
  departmentId: z.string().optional(),
})

export const assignmentIdParamSchema = z.object({
  id: z.string().min(1, 'Assignment ID is required'),
})

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>
export type UpdateAssignmentInput = z.infer<typeof updateAssignmentSchema>
export type AssignmentIdParam = z.infer<typeof assignmentIdParamSchema>
