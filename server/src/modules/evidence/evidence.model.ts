import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IEvidence extends Document {
  complaint: mongoose.Types.ObjectId
  uploadedBy: mongoose.Types.ObjectId
  originalName: string
  fileSize: number
  mimeType: string
  cloudinaryPublicId: string
  secureUrl: string
  width?: number | null
  height?: number | null
  location?: {
    type: 'Point'
    coordinates: [number, number]
    address?: string | null
  } | null
  locationSource?: 'GPS' | 'MANUAL' | null
  locationAccuracy?: number | null
  locationAddress?: string | null
  locationCapturedAt?: Date | null
  privacyScreeningStatus: 'PENDING' | 'CLEAN' | 'FLAGGED' | 'BLOCKED'
  privacyScreeningNotes?: string | null
}

const evidenceSchema = new Schema<IEvidence>(
  {
    complaint: {
      type: Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    cloudinaryPublicId: {
      type: String,
      required: true,
      unique: true,
    },
    secureUrl: {
      type: String,
      required: true,
    },
    width: { type: Number },
    height: { type: Number },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
      },
      address: { type: String, trim: true },
    },
    locationSource: {
      type: String,
      enum: ['GPS', 'MANUAL'],
    },
    locationAccuracy: { type: Number },
    locationAddress: { type: String, trim: true },
    locationCapturedAt: { type: Date },
    privacyScreeningStatus: {
      type: String,
      enum: ['PENDING', 'CLEAN', 'FLAGGED', 'BLOCKED'],
      default: 'PENDING',
      required: true,
      index: true,
    },
    privacyScreeningNotes: { type: String, trim: true },
  },
  { timestamps: true },
)

evidenceSchema.index({ location: '2dsphere' })
evidenceSchema.index({ complaint: 1, createdAt: -1 })
evidenceSchema.index({ uploadedBy: 1, createdAt: -1 })
evidenceSchema.index({ privacyScreeningStatus: 1, createdAt: -1 })
evidenceSchema.index({ createdAt: -1 })

export const Evidence: Model<IEvidence> =
  mongoose.models.Evidence || mongoose.model<IEvidence>('Evidence', evidenceSchema)
