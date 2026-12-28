import { z } from 'zod'

export const loginSchema = z.object({
  idToken: z.string().min(1, 'ID token is required'),
})

export const registerSchema = z.object({
  idToken: z.string().min(1, 'ID token is required'),
  profile: z.object({
    firstName: z.string().trim().min(1, 'First name is required'),
    lastName: z.string().trim().optional().default(''),
    mobileNumber: z.string().trim().regex(/^\d{10}$/, 'Mobile number must be 10 digits'),
  }).optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.input<typeof registerSchema>
