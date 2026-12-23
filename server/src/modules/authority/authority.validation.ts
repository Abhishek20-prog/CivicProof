import { z } from 'zod'

export const createAuthoritySchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  departmentIds: z
    .array(z.string().min(1, 'Department ID must not be empty'))
    .min(1, 'At least one department is required'),
  isActive: z.boolean().default(true),
})

export const updateAuthoritySchema = z.object({
  departmentIds: z
    .array(z.string().min(1, 'Department ID must not be empty'))
    .optional(),
  isActive: z.boolean().optional(),
})

export const authorityIdParamSchema = z.object({
  id: z.string().min(1, 'Authority ID is required'),
})

export type CreateAuthorityInput = z.infer<typeof createAuthoritySchema>
export type UpdateAuthorityInput = z.infer<typeof updateAuthoritySchema>
export type AuthorityIdParam = z.infer<typeof authorityIdParamSchema>
