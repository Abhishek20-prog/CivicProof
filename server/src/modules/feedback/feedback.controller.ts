import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { feedbackService } from './feedback.service'
import { AppError } from '../../middleware/error.middleware'
import {
  createFeedbackSchema,
  updateFeedbackSchema,
  reviewFeedbackSchema,
  feedbackIdParamSchema,
  feedbackFiltersSchema,
} from './feedback.validation'

export class FeedbackController {
  async createFeedback(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = createFeedbackSchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const filedBy = req.user?._id?.toString()
      if (!filedBy) {
        next(new AppError('Unauthorized', 401))
        return
      }

      const feedback = await feedbackService.createFeedback(
        parsed.data,
        filedBy,
      )

      res.status(201).json({
        success: true,
        data: {
          id: feedback._id,
          complaintId: feedback.complaint,
          filedBy: feedback.filedBy,
          type: feedback.type,
          reason: feedback.reason,
          description: feedback.description,
          status: feedback.status,
          createdAt: (feedback as any).createdAt,
          updatedAt: (feedback as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateFeedback(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = feedbackIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = updateFeedbackSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const actorId = req.user?._id?.toString()
      if (!actorId) {
        next(new AppError('Unauthorized', 401))
        return
      }

      const feedback = await feedbackService.updateFeedback(
        parsed.data.id,
        bodyParsed.data,
        actorId,
      )

      if (!feedback) {
        next(new AppError('Feedback not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: feedback._id,
          complaintId: feedback.complaint,
          type: feedback.type,
          reason: feedback.reason,
          description: feedback.description,
          status: feedback.status,
          updatedAt: (feedback as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async reviewFeedback(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = feedbackIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = reviewFeedbackSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const reviewedBy = req.user?._id?.toString()
      if (!reviewedBy) {
        next(new AppError('Unauthorized', 401))
        return
      }

      const feedback = await feedbackService.reviewFeedback(
        parsed.data.id,
        bodyParsed.data,
        reviewedBy,
      )

      if (!feedback) {
        next(new AppError('Feedback not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: feedback._id,
          status: feedback.status,
          resolutionNotes: feedback.resolutionNotes,
          reviewedBy: feedback.reviewedBy,
          reviewedAt: feedback.reviewedAt,
          updatedAt: (feedback as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getFeedbackById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = feedbackIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const feedback = await feedbackService.getFeedbackById(parsed.data.id)

      if (!feedback) {
        next(new AppError('Feedback not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: feedback._id,
          complaintId: feedback.complaint,
          filedBy: feedback.filedBy,
          type: feedback.type,
          reason: feedback.reason,
          description: feedback.description,
          status: feedback.status,
          resolutionNotes: feedback.resolutionNotes,
          reviewedBy: feedback.reviewedBy,
          reviewedAt: feedback.reviewedAt,
          createdAt: feedback.createdAt,
          updatedAt: feedback.updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getFeedbackByComplaint(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = feedbackIdParamSchema.safeParse({
        id: req.params.complaintId,
      })
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const feedback = await feedbackService.getFeedbackByComplaint(
        parsed.data.id,
      )

      res.status(200).json({
        success: true,
        data: feedback.map((f) => ({
          id: f._id,
          complaintId: f.complaint,
          filedBy: f.filedBy,
          type: f.type,
          reason: f.reason,
          description: f.description,
          status: f.status,
          resolutionNotes: f.resolutionNotes,
          reviewedBy: f.reviewedBy,
          reviewedAt: f.reviewedAt,
          createdAt: f.createdAt,
          updatedAt: f.updatedAt,
        })),
      })
    } catch (error) {
      next(error)
    }
  }

  async listFeedback(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const pageParam = req.query.page
      const limitParam = req.query.limit
      const page = pageParam ? Number(pageParam) : NaN
      const limit = limitParam ? Number(limitParam) : NaN
      const complaintId = req.query.complaintId as string | undefined
      const filedBy = req.query.filedBy as string | undefined
      const status = req.query.status as
        | 'OPEN'
        | 'UNDER_REVIEW'
        | 'RESOLVED'
        | 'REJECTED'
        | undefined
      const type = req.query.type as
        | 'CHALLENGE'
        | 'DISPUTE'
        | 'APPEAL'
        | undefined

      const result = await feedbackService.listFeedback({
        complaintId,
        filedBy,
        status,
        type,
        page: Number.isFinite(page) && page > 0 ? page : undefined,
        limit: Number.isFinite(limit) && limit > 0 ? limit : undefined,
      })

      res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }
}

export const feedbackController = new FeedbackController()
