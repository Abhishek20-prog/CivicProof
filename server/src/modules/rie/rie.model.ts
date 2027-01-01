import mongoose, { Schema, Document, Model } from 'mongoose'
import {
  RieScoreComponent,
  ResolutionIntegrityStatus,
  ResolutionIntegrityRecord,
} from './rie.types'

export interface IResolutionIntegrity extends Document {
  complaintId: mongoose.Types.ObjectId
  score: number
  components: Record<RieScoreComponent, number>
  threshold: number
  integrityStatus: ResolutionIntegrityStatus
  verifiedAt?: Date | null
  verifiedBy?: mongoose.Types.ObjectId | null
  evidenceCompleteness: number
  resolutionConfirmation: number
  citizenSatisfaction: number
  createdAt?: Date
  updatedAt?: Date
}

const resolutionIntegritySchema = new Schema<IResolutionIntegrity>(
  {
    complaintId: {
      type: Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      unique: true,
      index: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    evidenceCompleteness: {
      type: Number,
      required: true,
      min: 0,
      max: 40,
    },
    resolutionConfirmation: {
      type: Number,
      required: true,
      min: 0,
      max: 40,
    },
    citizenSatisfaction: {
      type: Number,
      required: true,
      min: 0,
      max: 20,
    },
    components: {
      type: Schema.Types.Mixed,
      required: true,
    },
    threshold: {
      type: Number,
      required: true,
      default: 70,
    },
    integrityStatus: {
      type: String,
      enum: [
        'PENDING',
        'INTEGRITY_VERIFIED',
        'INTEGRITY_UNVERIFIED',
        'REJECTED',
      ],
      default: 'PENDING',
      index: true,
    },
    verifiedAt: { type: Date },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true },
)

resolutionIntegritySchema.index({ integrityStatus: 1, createdAt: -1 })
resolutionIntegritySchema.index({ score: -1 })

export const ResolutionIntegrity: Model<IResolutionIntegrity> =
  mongoose.models.ResolutionIntegrity ||
  mongoose.model<IResolutionIntegrity>(
    'ResolutionIntegrity',
    resolutionIntegritySchema,
  )

export type { ResolutionIntegrityRecord }
