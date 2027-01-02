import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { civicCredService } from './civiccred.service'
import { AppError } from '../../middleware/error.middleware'
import {
  civicCredFiltersSchema,
  leaderboardQuerySchema,
  adminAdjustPointsSchema,
} from './civiccred.validation'
import { CIVICRED_LEVELS, CIVICRED_BADGES } from './civiccred.types'

export class CivicCredController {
  async getSummary(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id?.toString()
      if (!userId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const summary = await civicCredService.getSummary(userId)
      res.status(200).json({ success: true, data: summary })
    } catch (error) {
      next(error)
    }
  }

  async getPublicSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = String(req.params.userId)
      const summary = await civicCredService.getSummary(userId)
      res.status(200).json({ success: true, data: summary })
    } catch (error) {
      next(error)
    }
  }

  async getHistory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?._id?.toString()
      if (!userId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const parsed = civicCredFiltersSchema.safeParse(req.query)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const data = await civicCredService.getTransactionHistory(userId, parsed.data ?? {})
      res.status(200).json({ success: true, data })
    } catch (error) {
      next(error)
    }
  }

  async getLeaderboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = leaderboardQuerySchema.safeParse(req.query)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const scope = parsed.data?.scope ?? 'lifetime'
      const period = parsed.data?.period
      const limit = parsed.data?.limit
      const excludeUserId = parsed.data?.excludeUserId
      const data = await civicCredService.getLeaderboard({ scope, period, limit, excludeUserId })
      res.status(200).json({ success: true, data })
    } catch (error) {
      next(error)
    }
  }

  async getLevels(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(200).json({ success: true, data: CIVICRED_LEVELS })
    } catch (error) {
      next(error)
    }
  }

  async getBadges(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(200).json({ success: true, data: CIVICRED_BADGES })
    } catch (error) {
      next(error)
    }
  }

  async adminAdjust(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = adminAdjustPointsSchema.safeParse(req.body)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const adminId = req.user?._id?.toString()
      if (!adminId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const result = await civicCredService.adminAdjustPoints({
        adminId,
        userId: parsed.data.userId,
        points: parsed.data.points ?? 0,
        activityType: parsed.data.activityType,
        reason: parsed.data.reason,
        referenceType: parsed.data.referenceType,
        referenceId: parsed.data.referenceId,
      })
      res.status(200).json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  }

  async recompute(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = String(req.params.userId)
      const summary = await civicCredService.recomputeUser(userId)
      res.status(200).json({ success: true, data: summary })
    } catch (error) {
      next(error)
    }
  }
}

export const civicCredController = new CivicCredController()