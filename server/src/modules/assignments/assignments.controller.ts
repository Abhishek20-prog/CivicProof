import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { AssignmentStatus } from './assignments.types'
import { assignmentService } from './assignments.service'
import {
  createAssignmentSchema,
  updateAssignmentSchema,
  assignmentIdParamSchema,
} from './assignments.validation'
import { AppError } from '../../middleware/error.middleware'

export class AssignmentController {
  async createAssignment(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = createAssignmentSchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const assignedBy = req.user?._id?.toString()
      if (!assignedBy) {
        next(new AppError('Unauthorized', 401))
        return
      }

      const assignment = await assignmentService.createAssignment(
        parsed.data,
        assignedBy,
      )

      res.status(201).json({
        success: true,
        data: {
          id: assignment._id,
          complaintId: assignment.complaint,
          assignedTo: assignment.assignedTo,
          assignedBy: assignment.assignedBy,
          departmentId: assignment.department,
          status: assignment.status,
          notes: assignment.notes,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getAssignments(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const filters = {
        status: req.query.status as
          | AssignmentStatus
          | undefined,
        assignedTo: req.query.assignedTo as string | undefined,
        assignedBy: req.query.assignedBy as string | undefined,
        complaintId: req.query.complaintId as string | undefined,
        departmentId: req.query.departmentId as string | undefined,
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
      }

      const result = await assignmentService.getAssignments(filters)

      res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async getAssignmentById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = assignmentIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const assignment = await assignmentService.getAssignmentById(
        parsed.data.id,
      )

      if (!assignment) {
        next(new AppError('Assignment not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: assignment._id,
          complaintId: assignment.complaint,
          assignedTo: assignment.assignedTo,
          assignedBy: assignment.assignedBy,
          departmentId: assignment.department,
          status: assignment.status,
          notes: assignment.notes,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateAssignment(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = assignmentIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = updateAssignmentSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const assignment = await assignmentService.updateAssignment(
        parsed.data.id,
        bodyParsed.data,
      )

      if (!assignment) {
        next(new AppError('Assignment not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: assignment._id,
          complaintId: assignment.complaint,
          assignedTo: assignment.assignedTo,
          assignedBy: assignment.assignedBy,
          departmentId: assignment.department,
          status: assignment.status,
          notes: assignment.notes,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteAssignment(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = assignmentIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const deleted = await assignmentService.deleteAssignment(parsed.data.id)

      if (!deleted) {
        next(new AppError('Assignment not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        message: 'Assignment deleted',
      })
    } catch (error) {
      next(error)
    }
  }
}

export const assignmentController = new AssignmentController()
