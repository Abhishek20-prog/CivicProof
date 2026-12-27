import { z } from 'zod'

export const ALLOWED_VERIFICATION_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const

export const MAX_VERIFICATION_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

export const verificationDocumentSchema = z.object({
  docType: z.enum([
    'PHOTO',
    'EMPLOYEE_ID_CARD',
    'APPOINTMENT_LETTER',
    'ENDORSEMENT_LETTER',
    'OTHER',
  ]),
  originalName: z.string().min(1).max(200),
  mimeType: z.enum(ALLOWED_VERIFICATION_MIME_TYPES, {
    errorMap: () => ({
      message: 'Unsupported document format. Only JPG, PNG, WebP, and PDF are allowed.',
    }),
  }),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(MAX_VERIFICATION_FILE_SIZE, 'Document must not exceed 10 MB'),
  cloudinaryPublicId: z
    .string()
    .min(1)
    .refine(
      (id) => id.startsWith('civicproof/verification-private/'),
      'Document must be stored in private verification storage',
    ),
})

export const upsertApplicationSchema = z.object({
  requestedRole: z.enum(['SUPERVISOR', 'AUTHORITY']),
  personalInfo: z.object({
    fullLegalName: z.string().min(2, 'Full legal name is required').max(120),
    professionalEmail: z.string().email('Valid professional email is required'),
    contactNumber: z.string().min(7, 'Valid contact number is required').max(20),
    photoPublicId: z.string().optional(),
  }),
  employmentInfo: z.object({
    departmentName: z.string().min(2, 'Department name is required').max(150),
    officeName: z.string().min(2, 'Office / organisation is required').max(150),
    designation: z.string().min(2, 'Official designation is required').max(120),
    employeeId: z.string().min(2, 'Employee ID is required').max(80),
    workLocation: z.string().min(2, 'Location is required').max(150),
    jurisdiction: z.string().min(2, 'Jurisdiction / area of responsibility is required').max(200),
    reportingAuthorityContact: z.string().max(150).optional(),
  }),
  documents: z.array(verificationDocumentSchema).max(6).default([]),
  declarationAccepted: z.boolean(),
  consentAccepted: z.boolean(),
})

export const submitApplicationSchema = upsertApplicationSchema.superRefine((data, ctx) => {
  if (!data.declarationAccepted) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['declarationAccepted'],
      message: 'Accuracy declaration must be accepted before submission',
    })
  }
  if (!data.consentAccepted) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['consentAccepted'],
      message: 'Verification consent must be accepted before submission',
    })
  }
  const hasIdCard = data.documents.some((d) => d.docType === 'EMPLOYEE_ID_CARD')
  const hasAppointment = data.documents.some((d) => d.docType === 'APPOINTMENT_LETTER')
  if (!hasIdCard || !hasAppointment) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['documents'],
      message: 'Both Government Employee ID Card and Appointment Letter are required',
    })
  }
})

export const reviewDecisionSchema = z.object({
  status: z.enum([
    'UNDER_REVIEW',
    'ADDITIONAL_INFO_REQUIRED',
    'APPROVED',
    'REJECTED',
  ]),
  reviewNotes: z.string().max(1000).optional(),
  rejectionReason: z.string().max(1000).optional(),
})

export type UpsertApplicationInput = z.infer<typeof upsertApplicationSchema>
export type ReviewDecisionInput = z.infer<typeof reviewDecisionSchema>
