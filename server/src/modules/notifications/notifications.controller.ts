import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { notificationService } from './notifications.service'
import {
  notificationIdParamSchema,
  notificationFiltersSchema,
} from './notifications.validation'
import { AppError } from '../../middleware/error.middleware'

export class NotificationController {
  async getNotifications(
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

      const parsed = notificationFiltersSchema.safeParse(req.query)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const filters = parsed.data ?? {}
      const result = await notificationService.getNotifications(userId, filters)

      res.status(200).json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  }

  async markRead(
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

      const parsed = notificationIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const ok = await notificationService.markRead(parsed.data.id, userId)
      if (!ok) {
        next(new AppError('Notification not found', 404))
        return
      }

      res.status(200).json({ success: true })
    } catch (error) {
      next(error)
    }
  }

  async markAllRead(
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

      const count = await notificationService.markAllRead(userId)
      res.status(200).json({ success: true, data: { updated: count } })
    } catch (error) {
      next(error)
    }
  }

  async deleteNotification(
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

      const parsed = notificationIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const ok = await notificationService.deleteNotification(parsed.data.id, userId)
      if (!ok) {
        next(new AppError('Notification not found', 404))
        return
      }

      res.status(200).json({ success: true, message: 'Notification deleted' })
    } catch (error) {
      next(error)
    }
  }
}

export const notificationController = new NotificationController()