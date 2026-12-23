import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IAssignment extends Document {
  complaint: mongoose.Types.ObjectId
  assignedTo: mongoose.Types.ObjectId
  assignedBy: mongoose.Types.ObjectId
  department?: mongoose.Types.ObjectId | null
  status: AssignmentStatus
  notes?: string | null
}

type AssignmentStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'REASSIGNED'
  | 'CANCELLED'

const assignmentSchema = new Schema<IAssignment>(
  {
    complaint: {
      type: Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
    },
    status: {
      type: String,
      enum: [
        'PENDING',
        'ASSIGNED',
        'IN_PROGRESS',
        'COMPLETED',
        'REASSIGNED',
        'CANCELLED',
      ],
      default: 'ASSIGNED',
      required: true,
      index: true,
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true },
)

assignmentSchema.index({ complaint: 1, status: 1 })
assignmentSchema.index({ assignedTo: 1, status: 1 })
assignmentSchema.index({ createdAt: -1 })

export const Assignment: Model<IAssignment> =
  mongoose.models.Assignment ||
  mongoose.model<IAssignment>('Assignment', assignmentSchema)
