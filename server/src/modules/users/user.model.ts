import mongoose, { Schema, Document } from 'mongoose'
import { IUser } from './user.types'

export interface IUserDocument extends IUser, Document {}

const userSchema = new Schema<IUserDocument>(
  {
    firebaseUid: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    role: {
      type: String,
      required: true,
      enum: [
        'CITIZEN',
        'FIELD_WORKER',
        'SUPERVISOR',
        'AUTHORITY',
        'HIGHER_AUTHORITY',
        'PUBLIC_VISITOR',
      ],
      default: 'CITIZEN',
    },
    accountStatus: {
      type: String,
      enum: ['ACTIVE', 'SUSPENDED', 'PENDING'],
      default: 'ACTIVE',
    },
    profile: {
      displayName: { type: String, trim: true },
      phoneNumber: { type: String, trim: true },
      photoURL: { type: String },
    },
  },
  { timestamps: true },
)

userSchema.index({ firebaseUid: 1 }, { unique: true })

export const User = mongoose.model<IUserDocument>('User', userSchema)
