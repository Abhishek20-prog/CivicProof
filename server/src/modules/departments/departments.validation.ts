import { z } from 'zod'

export const createDepartmentSchema = z.object({
  name: z.string().min(2, 'Department name must be at least 2 characters'),
  code: z
    .string()
    .min(2, 'Department code must be at least 2 characters')
    .max(10, 'Department code must be at most 10 characters')
    .refine((val) => /^[A-Z0-9]+$/.test(val), {
      message: 'Department code must be uppercase alphanumeric',
    }),
  description: z.string().optional(),
  category: z.string().optional(),
  isActive: z.boolean().default(true),
})

export const updateDepartmentSchema = z.object({
  name: z.string().min(2).optional(),
  code: z
    .string()
    .min(2)
    .max(10)
    .refine((val) => /^[A-Z0-9]+$/.test(val), {
      message: 'Department code must be uppercase alphanumeric',
    })
    .optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  isActive: z.boolean().optional(),
})

export const createCategorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters'),
  slug: z
    .string()
    .min(2, 'Category slug must be at least 2 characters')
    .refine((val) => /^[a-z0-9-]+$/.test(val), {
      message: 'Category slug must be lowercase alphanumeric with hyphens',
    }),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
})

export const updateCategorySchema = z.object({
  name: z.string().min(2).optional(),
  slug: z
    .string()
    .min(2)
    .refine((val) => /^[a-z0-9-]+$/.test(val), {
      message: 'Category slug must be lowercase alphanumeric with hyphens',
    })
    .optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
})

export const departmentIdParamSchema = z.object({
  id: z.string().min(1, 'Department ID is required'),
})

export const categoryIdParamSchema = z.object({
  id: z.string().min(1, 'Category ID is required'),
})

export type CreateDepartmentInput = z.input<typeof createDepartmentSchema>
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>
export type CreateCategoryInput = z.input<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export type DepartmentIdParam = z.infer<typeof departmentIdParamSchema>
export type CategoryIdParam = z.infer<typeof categoryIdParamSchema>
