import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { escalationService } from './escalations.service'
import { AppError } from '../../middleware/error.middleware'
import {
  createEscalationSchema,
  updateEscalationSchema,
  escalationIdParamSchema,
  escalationFiltersSchema,
} from './escalations.validation'

export class EscalationController {
  async createEscalation(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = createEscalationSchema.safeParse(req.body)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const raisedBy = req.user?._id?.toString()
      if (!raisedBy) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const escalation = await escalationService.createEscalation(parsed.data, raisedBy)
      res.status(201).json({ success: true, data: escalation })
    } catch (error) {
      next(error)
    }
  }

  async updateEscalation(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = escalationIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const bodyParsed = updateEscalationSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        next(new AppError(bodyParsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const actorId = req.user?._id?.toString()
      if (!actorId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const escalation = await escalationService.updateEscalation(parsed.data.id, bodyParsed.data, actorId)
      if (!escalation) {
        next(new AppError('Escalation not found', 404))
        return
      }
      res.status(200).json({ success: true, data: escalation })
    } catch (error) {
      next(error)
    }
  }

  async getEscalationById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = escalationIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const escalation = await escalationService.getEscalationById(parsed.data.id)
      if (!escalation) {
        next(new AppError('Escalation not found', 404))
        return
      }
      res.status(200).json({ success: true, data: escalation })
    } catch (error) {
      next(error)
    }
  }

  async getEscalationsByComplaint(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const complaintId = req.params.complaintId
      const escalations = await escalationService.getEscalationsByComplaint(complaintId)
      res.status(200).json({ success: true, data: escalations })
    } catch (error) {
      next(error)
    }
  }

  async listEscalations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = escalationFiltersSchema.safeParse(req.query)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const result = await escalationService.listEscalations(parsed.data ?? {})
      res.status(200).json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  }
}

export const escalationController = new EscalationController()
