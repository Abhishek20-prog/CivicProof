import { z } from 'zod'

export const loginSchema = z.object({
  idToken: z.string().min(1, 'ID token is required'),
})

export const registerSchema = z.object({
  idToken: z.string().min(1, 'ID token is required'),
  profile: z.object({
    firstName: z.string().trim().min(1, 'First name is required'),
    lastName: z.string().trim().min(1, 'Last name is required'),
    mobileNumber: z.string().trim().min(1, 'Mobile number is required'),
  }).optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.input<typeof registerSchema>
