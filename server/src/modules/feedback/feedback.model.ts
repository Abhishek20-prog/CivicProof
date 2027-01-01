import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IFeedback extends Document {
  complaint: mongoose.Types.ObjectId
  filedBy: mongoose.Types.ObjectId
  type: 'CHALLENGE' | 'DISPUTE' | 'APPEAL'
  reason: string
  description?: string | null
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED'
  resolutionNotes?: string | null
  reviewedBy?: mongoose.Types.ObjectId | null
  reviewedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

const feedbackSchema = new Schema<IFeedback>(
  {
    complaint: {
      type: Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },
    filedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['CHALLENGE', 'DISPUTE', 'APPEAL'],
      required: true,
      default: 'CHALLENGE',
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 500,
    },
    description: { type: String, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED'],
      default: 'OPEN',
      index: true,
    },
    resolutionNotes: { type: String, trim: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
)

feedbackSchema.index({ complaint: 1, createdAt: -1 })
feedbackSchema.index({ filedBy: 1, createdAt: -1 })
feedbackSchema.index({ status: 1, createdAt: -1 })

export const Feedback: Model<IFeedback> =
  mongoose.models.Feedback || mongoose.model<IFeedback>('Feedback', feedbackSchema)
