import { z } from 'zod'

export const createWorkOrderSchema = z.object({
  complaintId: z.string().min(1, 'Complaint ID is required'),
  assignmentId: z.string().optional(),
  assignedTo: z.string().min(1, 'Assignee user ID is required'),
  departmentId: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z
    .enum([
      'PENDING',
      'ASSIGNED',
      'IN_PROGRESS',
      'COMPLETED',
      'CANCELLED',
      'OVERDUE',
    ])
    .optional(),
  deadline: z
    .string()
    .datetime({ message: 'Deadline must be a valid ISO 8601 datetime' }),
  notes: z.string().optional(),
})

export const updateWorkOrderSchema = z.object({
  assignmentId: z.string().optional(),
  assignedTo: z.string().optional(),
  departmentId: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  status: z
    .enum([
      'PENDING',
      'ASSIGNED',
      'IN_PROGRESS',
      'COMPLETED',
      'CANCELLED',
      'OVERDUE',
    ])
    .optional(),
  deadline: z
    .string()
    .datetime({ message: 'Deadline must be a valid ISO 8601 datetime' })
    .optional(),
  notes: z.string().optional(),
})

export const workOrderIdParamSchema = z.object({
  id: z.string().min(1, 'Work order ID is required'),
})

export type CreateWorkOrderInput = z.infer<typeof createWorkOrderSchema>
export type UpdateWorkOrderInput = z.infer<typeof updateWorkOrderSchema>
export type WorkOrderIdParam = z.infer<typeof workOrderIdParamSchema>
