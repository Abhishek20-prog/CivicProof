import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IAuthority extends Document {
  user: mongoose.Types.ObjectId
  departments: mongoose.Types.ObjectId[]
  isActive: boolean
}

const authoritySchema = new Schema<IAuthority>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    departments: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Department',
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

authoritySchema.index({ user: 1 }, { unique: true })
authoritySchema.index({ isActive: 1 })
authoritySchema.index({ departments: 1 })

export const Authority: Model<IAuthority> =
  mongoose.models.Authority ||
  mongoose.model<IAuthority>('Authority', authoritySchema)
