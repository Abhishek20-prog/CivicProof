import mongoose, { Schema, Document, Model } from 'mongoose'
import { ISurvey, ISurveyResponse } from './surveys.types'

const surveySchema = new Schema<ISurvey>(
  {
    complaint: { type: Schema.Types.ObjectId, ref: 'Complaint', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    locality: { type: String, trim: true, default: 'Delhi NCR', index: true },
    title: { type: String, trim: true, required: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['DRAFT', 'OPEN', 'CLOSED', 'EXPIRED'], default: 'DRAFT', index: true },
    eligibleParticipants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    minResponses: { type: Number, default: 1, min: 1 },
    expiresAt: { type: Date },
    closedAt: { type: Date },
  },
  { timestamps: true },
)

surveySchema.index({ complaint: 1, status: 1 })
surveySchema.index({ locality: 1, status: 1 })

const surveyResponseSchema = new Schema<ISurveyResponse>(
  {
    survey: { type: Schema.Types.ObjectId, ref: 'Survey', required: true, index: true },
    respondent: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    response: { type: String, enum: ['SATISFIED', 'PARTIALLY_SATISFIED', 'NOT_SATISFIED'], required: true },
    comment: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
)

surveyResponseSchema.index({ survey: 1, respondent: 1 }, { unique: true })

export const Survey: Model<ISurvey> = mongoose.models.Survey || mongoose.model<ISurvey>('Survey', surveySchema)
export const SurveyResponse: Model<ISurveyResponse> =
  mongoose.models.SurveyResponse || mongoose.model<ISurveyResponse>('SurveyResponse', surveyResponseSchema)