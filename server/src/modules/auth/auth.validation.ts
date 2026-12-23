import { z } from 'zod'

export const loginSchema = z.object({
  idToken: z.string().min(1, 'ID token is required'),
})

export const registerSchema = z.object({
  idToken: z.string().min(1, 'ID token is required'),
  role: z.enum(['CITIZEN', 'AUTHORITY', 'SUPERVISOR']).default('CITIZEN'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.input<typeof registerSchema>
