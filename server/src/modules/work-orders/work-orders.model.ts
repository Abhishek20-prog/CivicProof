import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IWorkOrder extends Document {
  complaint: mongoose.Types.ObjectId
  assignment?: mongoose.Types.ObjectId | null
  assignedTo: mongoose.Types.ObjectId
  assignedBy: mongoose.Types.ObjectId
  department?: mongoose.Types.ObjectId | null
  title: string
  description?: string | null
  status: WorkOrderStatus
  deadline: Date
  completedAt?: Date | null
  notes?: string | null
}

type WorkOrderStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'OVERDUE'

const workOrderSchema = new Schema<IWorkOrder>(
  {
    complaint: {
      type: Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },
    assignment: {
      type: Schema.Types.ObjectId,
      ref: 'Assignment',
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
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: [
        'PENDING',
        'ASSIGNED',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED',
        'OVERDUE',
      ],
      default: 'PENDING',
      required: true,
      index: true,
    },
    deadline: {
      type: Date,
      required: true,
      index: true,
    },
    completedAt: { type: Date },
    notes: { type: String, trim: true },
  },
  { timestamps: true },
)

workOrderSchema.index({ complaint: 1, status: 1 })
workOrderSchema.index({ assignedTo: 1, status: 1 })
workOrderSchema.index({ deadline: 1, status: 1 })
workOrderSchema.index({ createdAt: -1 })

export const WorkOrder: Model<IWorkOrder> =
  mongoose.models.WorkOrder ||
  mongoose.model<IWorkOrder>('WorkOrder', workOrderSchema)
