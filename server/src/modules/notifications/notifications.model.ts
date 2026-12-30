import mongoose, { Schema, Document, Model } from 'mongoose'

export interface INotification extends Document {
  recipient: mongoose.Types.ObjectId
  type:
    | 'COMPLAINT_CREATED'
    | 'COMPLAINT_STATUS_UPDATED'
    | 'REMINDER_10H'
    | 'REMINDER_16H'
    | 'REMINDER_21H'
    | 'REMINDER_24H'
    | 'REMINDER_29H'
    | 'WORK_ORDER_OVERDUE'
  title: string
  body: string
  channel: 'IN_APP' | 'EMAIL' | 'SMS'
  read: boolean
  dedupKey: string
  complaint?: mongoose.Types.ObjectId | null
  workOrder?: mongoose.Types.ObjectId | null
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'COMPLAINT_CREATED',
        'COMPLAINT_STATUS_UPDATED',
        'REMINDER_10H',
        'REMINDER_16H',
        'REMINDER_21H',
        'REMINDER_24H',
        'REMINDER_29H',
        'WORK_ORDER_OVERDUE',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    body: {
      type: String,
      required: true,
      trim: true,
    },
    channel: {
      type: String,
      enum: ['IN_APP', 'EMAIL', 'SMS'],
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    dedupKey: {
      type: String,
      required: true,
      unique: true,
    },
    complaint: {
      type: Schema.Types.ObjectId,
      ref: 'Complaint',
      index: true,
    },
    workOrder: {
      type: Schema.Types.ObjectId,
      ref: 'WorkOrder',
    },
  },
  { timestamps: true },
)

notificationSchema.index({ recipient: 1, createdAt: -1 })
notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 })
notificationSchema.index({ complaint: 1, createdAt: -1 })

export const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>('Notification', notificationSchema)