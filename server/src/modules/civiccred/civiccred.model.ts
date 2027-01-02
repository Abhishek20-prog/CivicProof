import mongoose, { Schema, Document, Model } from 'mongoose'
import { ICivicCredTransaction } from './civiccred.types'

export interface ICivicCredSummaryDoc extends Document {
  userId: mongoose.Types.ObjectId
  totalPoints: number
  levelIndex: number
  levelId: string
  levelName: string
  stats: Record<string, number>
  monthlyPoints: number
  monthlyMonthKey: string
  earnedBadges: string[]
  lastActivityAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export interface ICivicCredBadgeDoc extends Document {
  userId: mongoose.Types.ObjectId
  badgeId: string
  badgeName: string
  kind: 'achievement' | 'bonus'
  stat: string
  target: number
  unlockedAt: Date
  createdAt?: Date
  updatedAt?: Date
}

const civicCredTransactionSchema = new Schema<ICivicCredTransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    activityType: {
      type: String,
      required: true,
      index: true,
    },
    points: { type: Number, required: true },
    referenceType: { type: String, default: null },
    referenceId: { type: String, default: null },
    activityKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    metadata: { type: Schema.Types.Mixed, default: null },
    reversed: { type: Boolean, default: false, index: true },
    reversalOf: { type: Schema.Types.ObjectId, ref: 'CivicCredTransaction', default: null },
  },
  { timestamps: true },
)

civicCredTransactionSchema.index({ userId: 1, createdAt: -1 })
civicCredTransactionSchema.index({ userId: 1, activityType: 1, createdAt: -1 })
civicCredTransactionSchema.index({ referenceType: 1, referenceId: 1 })

export const CivicCredTransaction: Model<ICivicCredTransaction> =
  mongoose.models.CivicCredTransaction ||
  mongoose.model<ICivicCredTransaction>(
    'CivicCredTransaction',
    civicCredTransactionSchema,
  )

const civicCredSummarySchema = new Schema<ICivicCredSummaryDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    totalPoints: { type: Number, required: true, default: 0 },
    levelIndex: { type: Number, required: true, default: 0 },
    levelId: { type: String, required: true, default: 'civic-newcomer' },
    levelName: { type: String, required: true, default: 'Civic Newcomer' },
    stats: { type: Schema.Types.Mixed, default: {} },
    monthlyPoints: { type: Number, required: true, default: 0 },
    monthlyMonthKey: { type: String, required: false, default: '' },
    earnedBadges: { type: [String], default: [] },
    lastActivityAt: { type: Date, default: null },
  },
  { timestamps: true },
)

civicCredSummarySchema.index({ totalPoints: -1 })

export const CivicCredSummary: Model<ICivicCredSummaryDoc> =
  mongoose.models.CivicCredSummary ||
  mongoose.model<ICivicCredSummaryDoc>('CivicCredSummary', civicCredSummarySchema)

const civicCredBadgeSchema = new Schema<ICivicCredBadgeDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    badgeId: { type: String, required: true },
    badgeName: { type: String, required: true },
    kind: { type: String, enum: ['achievement', 'bonus'], required: true },
    stat: { type: String, required: true },
    target: { type: Number, required: true },
    unlockedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

civicCredBadgeSchema.index({ userId: 1, badgeId: 1 }, { unique: true })

export const CivicCredBadge: Model<ICivicCredBadgeDoc> =
  mongoose.models.CivicCredBadge ||
  mongoose.model<ICivicCredBadgeDoc>('CivicCredBadge', civicCredBadgeSchema)

export type { Model }