import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IComplaint extends Document {
  citizenId: mongoose.Types.ObjectId
  citizenName?: string | null
  department: mongoose.Types.ObjectId
  category: mongoose.Types.ObjectId
  description: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  status:
    | 'PENDING'
    | 'ACKNOWLEDGED'
    | 'ASSIGNED'
    | 'IN_PROGRESS'
    | 'RESOLVED'
    | 'REJECTED'
    | 'CLOSED'
  location?: {
    type: 'Point'
    coordinates: [number, number]
    address?: string | null
  } | null
  evidenceUrls: string[]
  duplicateOf?: mongoose.Types.ObjectId | null
  resolvedAt?: Date | null
  resolvedBy?: mongoose.Types.ObjectId | null
  resolutionNotes?: string | null
}

const complaintSchema = new Schema<IComplaint>(
  {
    citizenId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    citizenName: { type: String, trim: true },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
      index: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'DepartmentCategory',
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
      required: true,
    },
    status: {
      type: String,
      enum: [
        'PENDING',
        'ACKNOWLEDGED',
        'ASSIGNED',
        'IN_PROGRESS',
        'RESOLVED',
        'REJECTED',
        'CLOSED',
      ],
      default: 'PENDING',
      required: true,
      index: true,
    },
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
    evidenceUrls: { type: [String], default: [] },
    duplicateOf: {
      type: Schema.Types.ObjectId,
      ref: 'Complaint',
    },
    resolvedAt: { type: Date },
    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    resolutionNotes: { type: String, trim: true },
  },
  { timestamps: true },
)

complaintSchema.index({ location: '2dsphere' })
complaintSchema.index({ citizenId: 1, createdAt: -1 })
complaintSchema.index({ status: 1, createdAt: -1 })
complaintSchema.index({ department: 1, status: 1 })

export const Complaint: Model<IComplaint> =
  mongoose.models.Complaint || mongoose.model<IComplaint>('Complaint', complaintSchema)
