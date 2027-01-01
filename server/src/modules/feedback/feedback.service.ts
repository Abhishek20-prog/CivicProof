import { Types } from 'mongoose'
import { Feedback as FeedbackModel } from './feedback.model'
import { Complaint } from '../complaints/complaints.model'
import { User } from '../users/user.model'
import { AppError } from '../../middleware/error.middleware'
import {
  Feedback,
  FeedbackFilters,
  PaginatedFeedback,
} from './feedback.types'
import {
  CreateFeedbackInput,
  UpdateFeedbackInput,
  ReviewFeedbackInput,
} from './feedback.validation'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const MAX_FEEDBACK_PER_USER_PER_DAY = 3

function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

const REVIEWER_ROLES = ['AUTHORITY', 'HIGHER_AUTHORITY'] as const

export class FeedbackService {
  /**
   * File a challenge/dispute/appeal against a complaint.
   * The reviewer/role check (AUTHORITY / HIGHER_AUTHORITY for review actions)
   * is enforced at the route layer; this service guards against duplicate
   * open feedback and per-user daily submission limits.
   */
  async createFeedback(
    data: CreateFeedbackInput,
    filedBy: string,
  ): Promise<Feedback> {
    const complaint = await Complaint.findById(data.complaintId).lean()
    if (!complaint) {
      throw new AppError('Complaint not found', 404)
    }

    if (complaint.status === 'CLOSED') {
      throw new AppError(
        'Feedback cannot be filed on a closed complaint',
        409,
      )
    }

    const openExisting = await FeedbackModel.findOne({
      complaint: new Types.ObjectId(data.complaintId),
      filedBy: new Types.ObjectId(filedBy),
      status: { $in: ['OPEN', 'UNDER_REVIEW'] },
    })

    if (openExisting) {
      throw new AppError(
        'You already have an open feedback item for this complaint',
        409,
      )
    }

    const todayStart = startOfDay(new Date())
    const dailyCount = await FeedbackModel.countDocuments({
      filedBy: new Types.ObjectId(filedBy),
      createdAt: { $gte: todayStart },
    })
    if (dailyCount >= MAX_FEEDBACK_PER_USER_PER_DAY) {
      throw new AppError(
        `Daily feedback submission limit (${MAX_FEEDBACK_PER_USER_PER_DAY}) reached`,
        429,
      )
    }

    const feedback = await FeedbackModel.create({
      complaint: new Types.ObjectId(data.complaintId),
      filedBy: new Types.ObjectId(filedBy),
      type: data.type,
      reason: data.reason.trim(),
      description: data.description ?? null,
      status: 'OPEN',
    })

    return feedback as unknown as Feedback
  }

  /**
   * Update a feedback item's reason/description while it is still open.
   * Only the filer (or a reviewing authority) may update it.
   */
  async updateFeedback(
    id: string,
    data: UpdateFeedbackInput,
    actorId: string,
  ): Promise<Feedback | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid feedback ID', 400)
    }

    const feedback = await FeedbackModel.findById(id).lean()
    if (!feedback) {
      return null
    }

    if (feedback.status !== 'OPEN') {
      throw new AppError('Only open feedback items can be updated', 409)
    }

    const isFiler = String(feedback.filedBy) === actorId
    let isReviewer = false
    if (!isFiler) {
      const actor = await User.findById(actorId).select('role')
      isReviewer = Boolean(
        actor &&
          REVIEWER_ROLES.includes(
            actor.role as (typeof REVIEWER_ROLES)[number],
          ),
      )
    }

    if (!isFiler && !isReviewer) {
      throw new AppError('You are not allowed to update this feedback', 403)
    }

    const update: Record<string, unknown> = {}
    if (data.type !== undefined) update.type = data.type
    if (data.reason !== undefined) update.reason = data.reason.trim()
    if (data.description !== undefined) {
      update.description = data.description ?? null
    }

    const updated = await FeedbackModel.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).lean()

    return (updated ?? null) as unknown as Feedback
  }

  /**
   * Review a feedback item: set RESOLVED or REJECTED with optional notes.
   * Requires AUTHORITY or HIGHER_AUTHORITY (enforced at the route layer).
   */
  async reviewFeedback(
    id: string,
    data: ReviewFeedbackInput,
    reviewedBy: string,
  ): Promise<Feedback | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid feedback ID', 400)
    }

    const feedback = await FeedbackModel.findById(id).lean()
    if (!feedback) {
      return null
    }

    if (feedback.status === 'RESOLVED' || feedback.status === 'REJECTED') {
      throw new AppError('Feedback already reviewed', 409)
    }

    const updated = await FeedbackModel.findByIdAndUpdate(
      id,
      {
        $set: {
          status: data.status,
          resolutionNotes: data.resolutionNotes ?? null,
          reviewedBy: new Types.ObjectId(reviewedBy),
          reviewedAt: new Date(),
        },
      },
      { new: true, runValidators: true },
    ).lean()

    return (updated ?? null) as unknown as Feedback
  }

  async getFeedbackById(id: string): Promise<Feedback | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid feedback ID', 400)
    }

    const feedback = await FeedbackModel.findById(id)
      .populate('complaint', 'description status department')
      .populate('filedBy', 'email profile')
      .populate('reviewedBy', 'email profile')

    return (feedback ?? null) as unknown as Feedback | null
  }

  async getFeedbackByComplaint(complaintId: string): Promise<Feedback[]> {
    if (!Types.ObjectId.isValid(complaintId)) {
      throw new AppError('Invalid complaint ID', 400)
    }

    const feedback = await FeedbackModel.find({
      complaint: new Types.ObjectId(complaintId),
    })
      .populate('filedBy', 'email profile')
      .populate('reviewedBy', 'email profile')
      .sort({ createdAt: -1 })

    return feedback as unknown as Feedback[]
  }

  async listFeedback(
    filters: FeedbackFilters,
  ): Promise<PaginatedFeedback> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}

    if (filters.complaintId) {
      query.complaint = new Types.ObjectId(filters.complaintId)
    }
    if (filters.filedBy) {
      query.filedBy = new Types.ObjectId(filters.filedBy)
    }
    if (filters.status) {
      query.status = filters.status
    }
    if (filters.type) {
      query.type = filters.type
    }

    const [feedback, total] = await Promise.all([
      FeedbackModel.find(query)
        .populate('complaint', 'description status')
        .populate('filedBy', 'email profile')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      FeedbackModel.countDocuments(query),
    ])

    return {
      feedback: feedback as unknown as Feedback[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }
}

export const feedbackService = new FeedbackService()
