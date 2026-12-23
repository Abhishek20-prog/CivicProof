import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { workOrderService } from './work-orders.service'
import {
  createWorkOrderSchema,
  updateWorkOrderSchema,
  workOrderIdParamSchema,
} from './work-orders.validation'
import { AppError } from '../../middleware/error.middleware'

export class WorkOrderController {
  async createWorkOrder(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = createWorkOrderSchema.safeParse(req.body)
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

      const workOrder = await workOrderService.createWorkOrder(
        parsed.data,
        assignedBy,
      )

      res.status(201).json({
        success: true,
        data: {
          id: workOrder._id,
          complaintId: workOrder.complaint,
          assignmentId: workOrder.assignment,
          assignedTo: workOrder.assignedTo,
          assignedBy: workOrder.assignedBy,
          departmentId: workOrder.department,
          title: workOrder.title,
          description: workOrder.description,
          status: workOrder.status,
          deadline: workOrder.deadline,
          completedAt: workOrder.completedAt,
          notes: workOrder.notes,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getWorkOrders(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const filters = {
        status: req.query.status as WorkOrderStatus | undefined,
        assignedTo: req.query.assignedTo as string | undefined,
        assignedBy: req.query.assignedBy as string | undefined,
        complaintId: req.query.complaintId as string | undefined,
        assignmentId: req.query.assignmentId as string | undefined,
        departmentId: req.query.departmentId as string | undefined,
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
      }

      const result = await workOrderService.getWorkOrders(filters)

      res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async getWorkOrderById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = workOrderIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const workOrder = await workOrderService.getWorkOrderById(
        parsed.data.id,
      )

      if (!workOrder) {
        next(new AppError('Work order not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: workOrder._id,
          complaintId: workOrder.complaint,
          assignmentId: workOrder.assignment,
          assignedTo: workOrder.assignedTo,
          assignedBy: workOrder.assignedBy,
          departmentId: workOrder.department,
          title: workOrder.title,
          description: workOrder.description,
          status: workOrder.status,
          deadline: workOrder.deadline,
          completedAt: workOrder.completedAt,
          notes: workOrder.notes,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateWorkOrder(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = workOrderIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = updateWorkOrderSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const workOrder = await workOrderService.updateWorkOrder(
        parsed.data.id,
        bodyParsed.data,
      )

      if (!workOrder) {
        next(new AppError('Work order not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: workOrder._id,
          complaintId: workOrder.complaint,
          assignmentId: workOrder.assignment,
          assignedTo: workOrder.assignedTo,
          assignedBy: workOrder.assignedBy,
          departmentId: workOrder.department,
          title: workOrder.title,
          description: workOrder.description,
          status: workOrder.status,
          deadline: workOrder.deadline,
          completedAt: workOrder.completedAt,
          notes: workOrder.notes,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteWorkOrder(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = workOrderIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const deleted = await workOrderService.deleteWorkOrder(parsed.data.id)

      if (!deleted) {
        next(new AppError('Work order not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        message: 'Work order deleted',
      })
    } catch (error) {
      next(error)
    }
  }
}

import {
  WorkOrderStatus,
  WorkOrder,
  WorkOrderFilters,
  PaginatedWorkOrders,
} from './work-orders.types'

export const workOrderController = new WorkOrderController()
