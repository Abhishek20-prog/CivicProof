import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { rieService } from './rie.service'
import { AppError } from '../../middleware/error.middleware'
import {
  rieScoreComputeSchema,
  rieIdParamSchema,
  rieComplaintParamSchema,
  rieVerifySchema,
  type RieScoreComputeInput,
  type RieIdParam,
  type RieComplaintParam,
  type RieVerifyInput,
} from './rie.validation'

export class RieController {
  async computeScore(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = rieScoreComputeSchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const input: RieScoreComputeInput = parsed.data
      const result = rieService.computeScore(input)

      res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async computeAndPersist(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = rieComplaintParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = rieScoreComputeSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const complaintId = parsed.data.complaintId
      const input: RieScoreComputeInput = bodyParsed.data

      const record = await rieService.computeAndPersist(complaintId, input)

      res.status(200).json({
        success: true,
        data: {
          id: record._id,
          complaintId: record.complaintId,
          score: record.score,
          components: record.components,
          threshold: record.threshold,
          integrityStatus: record.integrityStatus,
          evidenceCompleteness: record.evidenceCompleteness,
          resolutionConfirmation: record.resolutionConfirmation,
          citizenSatisfaction: record.citizenSatisfaction,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async verify(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = rieComplaintParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = rieVerifySchema.safeParse(req.body ?? {})
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const verifiedBy = req.user?._id?.toString()
      if (!verifiedBy) {
        next(new AppError('Unauthorized', 401))
        return
      }

      const complaintId = parsed.data.complaintId
      const input: RieVerifyInput = bodyParsed.data

      const record = await rieService.verify(complaintId, verifiedBy, input)

      res.status(200).json({
        success: true,
        data: {
          id: record._id,
          complaintId: record.complaintId,
          score: record.score,
          integrityStatus: record.integrityStatus,
          verifiedAt: record.verifiedAt,
          verifiedBy: record.verifiedBy,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getByComplaintId(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = rieComplaintParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const record = await rieService.getByComplaintId(parsed.data.complaintId)

      if (!record) {
        next(new AppError('Resolution integrity record not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: record._id,
          complaintId: record.complaintId,
          score: record.score,
          components: record.components,
          threshold: record.threshold,
          integrityStatus: record.integrityStatus,
          evidenceCompleteness: record.evidenceCompleteness,
          resolutionConfirmation: record.resolutionConfirmation,
          citizenSatisfaction: record.citizenSatisfaction,
          verifiedAt: record.verifiedAt,
          verifiedBy: record.verifiedBy,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async list(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const pageParam = req.query.page
      const limitParam = req.query.limit
      const page = pageParam ? Number(pageParam) : NaN
      const limit = limitParam ? Number(limitParam) : NaN
      const integrityStatus = req.query.integrityStatus as
        | 'PENDING'
        | 'INTEGRITY_VERIFIED'
        | 'INTEGRITY_UNVERIFIED'
        | 'REJECTED'
        | undefined

      const result = await rieService.list({
        integrityStatus,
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

export const rieController = new RieController()
