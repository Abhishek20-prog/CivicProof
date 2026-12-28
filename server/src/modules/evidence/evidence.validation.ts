import { z } from 'zod'

export const evidenceLocationSchema = z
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
  .optional()

export const uploadEvidenceSchema = z.object({
  complaintId: z.string().min(1, 'Complaint ID is required'),
  originalName: z.string().min(1, 'Original file name is required'),
  fileSize: z
    .number()
    .positive('File size must be a positive number')
    .max(10 * 1024 * 1024, 'File size must not exceed 10 MB'),
  mimeType: z
    .string()
    .refine(
      (type) =>
        type.startsWith('image/') ||
        type.startsWith('video/') ||
        type.startsWith('application/pdf'),
      { message: 'Only image, video, and PDF files are supported' },
    ),
  cloudinaryPublicId: z.string().min(1, 'Cloudinary public ID is required'),
  secureUrl: z.string().url('Secure URL must be a valid URL'),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  location: evidenceLocationSchema,
  locationSource: z.enum(['GPS', 'MANUAL']).optional(),
  locationAccuracy: z.number().nonnegative().optional(),
  locationAddress: z.string().optional(),
  locationCapturedAt: z.string().datetime().optional(),
})

export const privacyScreeningSchema = z.object({
  status: z.enum(['PENDING', 'CLEAN', 'FLAGGED', 'BLOCKED']),
  notes: z.string().optional(),
})

export const evidenceIdParamSchema = z.object({
  id: z.string().min(1, 'Evidence ID is required'),
})

export const evidenceFiltersSchema = z
  .object({
    complaintId: z.string().optional(),
    uploadedBy: z.string().optional(),
    privacyScreeningStatus: z
      .enum(['PENDING', 'CLEAN', 'FLAGGED', 'BLOCKED'])
      .optional(),
    page: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
    limit: z.string().regex(/^\d+$/).transform((val) => Number(val)).optional(),
  })
  .optional()

export type UploadEvidenceInput = z.infer<typeof uploadEvidenceSchema>
export type PrivacyScreeningInput = z.infer<typeof privacyScreeningSchema>
export type EvidenceIdParam = z.infer<typeof evidenceIdParamSchema>
export type EvidenceFiltersInput = z.infer<typeof evidenceFiltersSchema>
