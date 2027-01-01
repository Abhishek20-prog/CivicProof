import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { complaintService } from './complaints.service'
import {
  createComplaintSchema,
  updateComplaintSchema,
  complaintIdParamSchema,
  complaintFiltersSchema,
} from './complaints.validation'
import { AppError } from '../../middleware/error.middleware'

export class ComplaintController {
  async createComplaint(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = createComplaintSchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const citizenId = req.user?._id?.toString()
      if (!citizenId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const citizenName = req.user?.profile?.displayName ?? null

      const complaint = await complaintService.createComplaint(
        parsed.data,
        citizenId,
        citizenName,
      )

      res.status(201).json({
        success: true,
        data: {
          id: complaint._id,
          citizenId: complaint.citizenId,
          citizenName: complaint.citizenName,
          department: complaint.department,
          category: complaint.category,
          description: complaint.description,
          severity: complaint.severity,
          status: complaint.status,
          location: complaint.location,
          evidenceUrls: complaint.evidenceUrls,
          duplicateOf: complaint.duplicateOf,
          createdAt: (complaint as any).createdAt,
          updatedAt: (complaint as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getComplaints(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = complaintFiltersSchema.safeParse(req.query)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const filters = parsed.data ?? {}
      const user = req.user
      const context = user
        ? {
            userId: user._id.toString(),
            role: user.role,
            departmentId: (user as unknown as { departmentId?: { toString(): string } }).departmentId?.toString() ?? null,
          }
        : undefined

      const result = await complaintService.getComplaints(filters, context)

      res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async getComplaintById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = complaintIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const complaint = await complaintService.getComplaintById(parsed.data.id)

      if (!complaint) {
        next(new AppError('Complaint not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: complaint._id,
          citizenId: complaint.citizenId,
          citizenName: complaint.citizenName,
          department: complaint.department,
          category: complaint.category,
          description: complaint.description,
          severity: complaint.severity,
          status: complaint.status,
          location: complaint.location,
          evidenceUrls: complaint.evidenceUrls,
          duplicateOf: complaint.duplicateOf,
          resolvedAt: complaint.resolvedAt,
          resolvedBy: complaint.resolvedBy,
          resolutionNotes: complaint.resolutionNotes,
          createdAt: (complaint as any).createdAt,
          updatedAt: (complaint as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateComplaint(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = complaintIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = updateComplaintSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const updatedBy = req.user?._id?.toString() ?? 'system'
      const context = req.user
        ? {
            userId: req.user._id.toString(),
            role: req.user.role,
            departmentId: (req.user as any).departmentId?.toString() ?? null,
          }
        : undefined

      const complaint = await complaintService.updateComplaint(
        parsed.data.id,
        bodyParsed.data,
        updatedBy,
        context,
      )

      if (!complaint) {
        next(new AppError('Complaint not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: complaint._id,
          status: complaint.status,
          severity: complaint.severity,
          resolutionNotes: complaint.resolutionNotes,
          resolvedAt: complaint.resolvedAt,
          resolvedBy: complaint.resolvedBy,
          updatedAt: (complaint as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteComplaint(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = complaintIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const deleted = await complaintService.deleteComplaint(parsed.data.id)

      if (!deleted) {
        next(new AppError('Complaint not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        message: 'Complaint deleted',
      })
    } catch (error) {
      next(error)
    }
  }

  async markAsDuplicate(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = complaintIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const { originalComplaintId } = req.body
      if (!originalComplaintId) {
        next(new AppError('originalComplaintId is required', 400))
        return
      }

      const complaint = await complaintService.markAsDuplicate(
        parsed.data.id,
        originalComplaintId,
      )

      if (!complaint) {
        next(new AppError('Complaint not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: complaint._id,
          status: complaint.status,
          duplicateOf: complaint.duplicateOf,
          resolutionNotes: complaint.resolutionNotes,
        },
      })
    } catch (error) {
      next(error)
    }
  }
}

export const complaintController = new ComplaintController()
