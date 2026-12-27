import mongoose, { Schema, Document, Model } from 'mongoose'
import type {
  ApplicationStatus,
  VerificationDocumentItem,
  VerificationEmploymentInfo,
  VerificationPersonalInfo,
  VerificationRole,
} from './verification.types'

export interface IVerificationApplication extends Document {
  userId: mongoose.Types.ObjectId
  requestedRole: VerificationRole
  status: ApplicationStatus
  personalInfo: VerificationPersonalInfo
  employmentInfo: VerificationEmploymentInfo
  documents: VerificationDocumentItem[]
  declarationAccepted: boolean
  consentAccepted: boolean
  reviewNotes?: string | null
  rejectionReason?: string | null
  reviewedBy?: mongoose.Types.ObjectId | null
  reviewedAt?: Date | null
  submittedAt?: Date | null
  retentionDeleteAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

const documentItemSchema = new Schema<VerificationDocumentItem>(
  {
    docType: {
      type: String,
      enum: ['PHOTO', 'EMPLOYEE_ID_CARD', 'APPOINTMENT_LETTER', 'ENDORSEMENT_LETTER', 'OTHER'],
      required: true,
    },
    originalName: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    cloudinaryPublicId: { type: String, required: true, trim: true },
    deliveryType: {
      type: String,
      enum: ['authenticated'],
      default: 'authenticated',
      required: true,
    },
  },
  { _id: false },
)

const verificationApplicationSchema = new Schema<IVerificationApplication>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    requestedRole: {
      type: String,
      enum: ['SUPERVISOR', 'AUTHORITY'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: [
        'DRAFT',
        'SUBMITTED',
        'UNDER_REVIEW',
        'ADDITIONAL_INFO_REQUIRED',
        'APPROVED',
        'REJECTED',
      ],
      default: 'DRAFT',
      required: true,
      index: true,
    },
    personalInfo: {
      fullLegalName: { type: String, required: true, trim: true },
      professionalEmail: { type: String, required: true, trim: true, lowercase: true },
      contactNumber: { type: String, required: true, trim: true },
      photoPublicId: { type: String, trim: true },
    },
    employmentInfo: {
      departmentName: { type: String, required: true, trim: true },
      officeName: { type: String, required: true, trim: true },
      designation: { type: String, required: true, trim: true },
      employeeId: { type: String, required: true, trim: true },
      workLocation: { type: String, required: true, trim: true },
      jurisdiction: { type: String, required: true, trim: true },
      reportingAuthorityContact: { type: String, trim: true },
    },
    documents: {
      type: [documentItemSchema],
      default: [],
    },
    declarationAccepted: { type: Boolean, default: false, required: true },
    consentAccepted: { type: Boolean, default: false, required: true },
    reviewNotes: { type: String, trim: true },
    rejectionReason: { type: String, trim: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    submittedAt: { type: Date },
    retentionDeleteAt: { type: Date },
  },
  { timestamps: true },
)

verificationApplicationSchema.index({ status: 1, createdAt: -1 })

export const VerificationApplication: Model<IVerificationApplication> =
  mongoose.models.VerificationApplication ||
  mongoose.model<IVerificationApplication>(
    'VerificationApplication',
    verificationApplicationSchema,
  )
