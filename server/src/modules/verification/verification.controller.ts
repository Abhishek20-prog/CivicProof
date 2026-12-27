import { Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { AppError } from '../../middleware/error.middleware'
import { verificationService } from './verification.service'
import {
  reviewDecisionSchema,
  submitApplicationSchema,
  upsertApplicationSchema,
} from './verification.validation'
import type { ApplicationStatus, VerificationRole } from './verification.types'

export class VerificationController {
  async getUploadSignature(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?._id?.toString()
      if (!userId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const data = await verificationService.getPrivateUploadSignature(userId)
      res.json({ success: true, data })
    } catch (error) {
      next(error)
    }
  }

  async getMyApplication(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?._id?.toString()
      if (!userId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const application = await verificationService.getMyApplication(userId)
      res.json({ success: true, data: application })
    } catch (error) {
      next(error)
    }
  }

  async saveDraft(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?._id?.toString()
      if (!userId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const parsed = upsertApplicationSchema.safeParse(req.body)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const application = await verificationService.upsertApplication(
        userId,
        parsed.data,
        false,
      )
      res.status(200).json({ success: true, data: application })
    } catch (error) {
      next(error)
    }
  }

  async submitApplication(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?._id?.toString()
      if (!userId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const parsed = submitApplicationSchema.safeParse(req.body)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const application = await verificationService.upsertApplication(
        userId,
        parsed.data,
        true,
      )
      res.status(201).json({ success: true, data: application })
    } catch (error) {
      next(error)
    }
  }

  async listApplications(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const status = req.query.status as ApplicationStatus | undefined
      const requestedRole = req.query.requestedRole as VerificationRole | undefined
      const applications = await verificationService.listApplications(status, requestedRole)
      res.json({ success: true, data: applications })
    } catch (error) {
      next(error)
    }
  }

  async getSignedDocumentUrl(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const reviewerId = req.user?._id?.toString()
      const reviewerRole = req.user?.role
      if (!reviewerId || !reviewerRole) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const publicId = String(req.query.publicId || '')
      if (!publicId) {
        next(new AppError('publicId query parameter is required', 400))
        return
      }
      const result = await verificationService.getSignedDocumentUrl(
        req.params.id,
        publicId,
        reviewerId,
        reviewerRole,
      )
      res.json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  }

  async reviewApplication(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const reviewerId = req.user?._id?.toString()
      const reviewerRole = req.user?.role
      if (!reviewerId || !reviewerRole) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const parsed = reviewDecisionSchema.safeParse(req.body)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const application = await verificationService.reviewApplication(
        req.params.id,
        reviewerId,
        reviewerRole,
        parsed.data,
      )
      res.json({ success: true, data: application })
    } catch (error) {
      next(error)
    }
  }

  async listAuditLogs(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const limit = Number(req.query.limit) || 50
      const logs = await verificationService.listAuditLogs(limit)
      res.json({ success: true, data: logs })
    } catch (error) {
      next(error)
    }
  }
}

export const verificationController = new VerificationController()
