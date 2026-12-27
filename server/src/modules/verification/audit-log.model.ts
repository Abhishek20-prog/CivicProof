import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IAuditLog extends Document {
  actorId: mongoose.Types.ObjectId
  actorRole: string
  action: string
  targetType: 'VERIFICATION_APPLICATION' | 'USER_ROLE' | 'VERIFICATION_DOCUMENT' | 'COMPLAINT' | 'WORK_ORDER'
  targetId: string
  metadata?: Record<string, unknown>
  createdAt: Date
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    actorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    actorRole: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: [
        'VERIFICATION_APPLICATION',
        'USER_ROLE',
        'VERIFICATION_DOCUMENT',
        'COMPLAINT',
        'WORK_ORDER',
      ],
      required: true,
    },
    targetId: {
      type: String,
      required: true,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

auditLogSchema.index({ createdAt: -1 })

export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', auditLogSchema)
