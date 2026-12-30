import { z } from 'zod'

export const notificationIdParamSchema = z.object({
  id: z.string().min(1, 'Notification ID is required'),
})

export const notificationFiltersSchema = z
  .object({
    read: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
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

export type NotificationIdParam = z.infer<typeof notificationIdParamSchema>
export type NotificationFiltersInput = z.infer<typeof notificationFiltersSchema>