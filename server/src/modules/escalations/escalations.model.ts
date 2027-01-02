import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IEscalation extends Document {
  complaint: mongoose.Types.ObjectId
  raisedBy: mongoose.Types.ObjectId
  reason: string
  description?: string | null
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  status: 'OPEN' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED'
  escalatedTo?: mongoose.Types.ObjectId | null
  resolutionNotes?: string | null
  resolvedBy?: mongoose.Types.ObjectId | null
  resolvedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

const escalationSchema = new Schema<IEscalation>(
  {
    complaint: { type: Schema.Types.ObjectId, ref: 'Complaint', required: true, index: true },
    raisedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reason: { type: String, required: true, trim: true, minlength: 10, maxlength: 500 },
    description: { type: String, trim: true, maxlength: 2000 },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM', required: true },
    status: { type: String, enum: ['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'], default: 'OPEN', index: true },
    escalatedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    resolutionNotes: { type: String, trim: true },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
)

escalationSchema.index({ complaint: 1, createdAt: -1 })
escalationSchema.index({ raisedBy: 1, createdAt: -1 })
escalationSchema.index({ status: 1, priority: 1, createdAt: -1 })

export const Escalation: Model<IEscalation> =
  mongoose.models.Escalation || mongoose.model<IEscalation>('Escalation', escalationSchema)
