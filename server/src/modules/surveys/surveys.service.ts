import { Types } from 'mongoose'
import { Survey, SurveyResponse } from './surveys.model'
import { AppError } from '../../middleware/error.middleware'
import { Survey as SurveyT, SurveyFilters, PaginatedSurveys, SurveyResults, SurveyResponse as SurveyResponseT } from './surveys.types'
import { CreateSurveyInput, UpdateSurveyInput, RespondSurveyInput, SurveyFiltersInput } from './surveys.validation'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

function toSurvey(doc: any): SurveyT {
  return {
    _id: doc._id?.toString(),
    complaint: doc.complaint?.toString(),
    createdBy: doc.createdBy?.toString(),
    locality: doc.locality,
    title: doc.title,
    description: doc.description ?? null,
    status: doc.status,
    eligibleParticipants: (doc.eligibleParticipants || []).map((x: any) => x.toString()),
    minResponses: doc.minResponses,
    expiresAt: doc.expiresAt ?? null,
    closedAt: doc.closedAt ?? null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

function toResponse(doc: any): SurveyResponseT {
  return {
    _id: doc._id?.toString(),
    survey: doc.survey?.toString(),
    respondent: doc.respondent?.toString(),
    response: doc.response,
    comment: doc.comment ?? null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

export class SurveyService {
  async createSurvey(data: CreateSurveyInput, createdBy: string): Promise<SurveyT> {
    const survey = await Survey.create({
      complaint: new Types.ObjectId(data.complaintId),
      createdBy: new Types.ObjectId(createdBy),
      locality: data.locality,
      title: data.title,
      description: data.description ?? null,
      eligibleParticipants: (data.eligibleParticipants || []).map((id) => new Types.ObjectId(id)),
      minResponses: data.minResponses,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      status: 'DRAFT',
    })
    return toSurvey(survey)
  }

  async updateSurvey(id: string, data: UpdateSurveyInput): Promise<SurveyT | null> {
    const update: any = {}
    if (data.title !== undefined) update.title = data.title
    if (data.description !== undefined) update.description = data.description
    if (data.status !== undefined) update.status = data.status
    if (data.minResponses !== undefined) update.minResponses = data.minResponses
    if (data.expiresAt !== undefined) update.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null
    if (data.status === 'CLOSED') update.closedAt = new Date()
    const survey = await Survey.findByIdAndUpdate(id, update, { new: true })
    return survey ? toSurvey(survey) : null
  }

  async getSurveyById(id: string): Promise<SurveyT | null> {
    const survey = await Survey.findById(id)
    return survey ? toSurvey(survey) : null
  }

  async listSurveys(filters: SurveyFiltersInput = {}): Promise<PaginatedSurveys> {
    const page = filters?.page ?? DEFAULT_PAGE
    const limit = filters?.limit ?? DEFAULT_LIMIT
    const query: any = {}
    if (filters?.complaintId) query.complaint = new Types.ObjectId(filters.complaintId)
    if (filters?.status) query.status = filters.status
    if (filters?.locality) query.locality = filters.locality
    const skip = (page - 1) * limit
    const [docs, total] = await Promise.all([
      Survey.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Survey.countDocuments(query),
    ])
    return {
      surveys: docs.map(toSurvey),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    }
  }

  async openSurvey(id: string): Promise<SurveyT | null> {
    return this.updateSurvey(id, { status: 'OPEN' } as any)
  }

  async respond(surveyId: string, respondentId: string, data: RespondSurveyInput): Promise<SurveyResponseT> {
    const survey = await Survey.findById(surveyId)
    if (!survey) throw new AppError('Survey not found', 404)
    if (survey.status !== 'OPEN') throw new AppError('Survey is not open', 409)
    if (survey.expiresAt && survey.expiresAt < new Date()) {
      await Survey.findByIdAndUpdate(surveyId, { status: 'EXPIRED' })
      throw new AppError('Survey has expired', 409)
    }
    const eligible = (survey.eligibleParticipants || []).map((x: any) => x.toString())
    if (eligible.length > 0 && !eligible.includes(respondentId)) {
      throw new AppError('You are not eligible to respond to this survey', 403)
    }
    const existing = await SurveyResponse.findOne({ survey: new Types.ObjectId(surveyId), respondent: new Types.ObjectId(respondentId) })
    if (existing) throw new AppError('You have already responded to this survey', 409)
    const resp = await SurveyResponse.create({
      survey: new Types.ObjectId(surveyId),
      respondent: new Types.ObjectId(respondentId),
      response: data.response,
      comment: data.comment ?? null,
    })
    return toResponse(resp)
  }

  async getResponses(surveyId: string): Promise<SurveyResponseT[]> {
    const docs = await SurveyResponse.find({ survey: new Types.ObjectId(surveyId) }).sort({ createdAt: -1 })
    return docs.map(toResponse)
  }

  async getResults(surveyId: string): Promise<SurveyResults> {
    const survey = await Survey.findById(surveyId)
    if (!survey) throw new AppError('Survey not found', 404)
    const responses = await SurveyResponse.find({ survey: new Types.ObjectId(surveyId) })
    const satisfied = responses.filter((r) => r.response === 'SATISFIED').length
    const partially = responses.filter((r) => r.response === 'PARTIALLY_SATISFIED').length
    const notSat = responses.filter((r) => r.response === 'NOT_SATISFIED').length
    const total = responses.length
    const score = total > 0 ? Math.round(((satisfied * 1 + partially * 0.5) / total) * 100) : 0
    return {
      surveyId: surveyId,
      totalResponses: total,
      minResponses: survey.minResponses,
      isValid: total >= survey.minResponses,
      satisfied,
      partiallySatisfied: partially,
      notSatisfied: notSat,
      satisfactionScore: score,
    }
  }
}

export const surveyService = new SurveyService()