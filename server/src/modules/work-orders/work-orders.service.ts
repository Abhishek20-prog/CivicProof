import mongoose, { Types } from 'mongoose'
import { WorkOrder as WorkOrderModel, IWorkOrder } from './work-orders.model'
import { Complaint } from '../complaints/complaints.model'
import { Assignment } from '../assignments/assignments.model'
import { User } from '../users/user.model'
import { Department } from '../departments/departments.model'
import {
  CreateWorkOrderInput,
  UpdateWorkOrderInput,
} from './work-orders.validation'
import {
  WorkOrder,
  WorkOrderFilters,
  PaginatedWorkOrders,
} from './work-orders.types'
import { AppError } from '../../middleware/error.middleware'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

export class WorkOrderService {
  async createWorkOrder(
    data: CreateWorkOrderInput,
    assignedBy: string,
  ): Promise<IWorkOrder> {
    // Validate complaint exists
    const complaint = await Complaint.findById(data.complaintId)
    if (!complaint) {
      throw new AppError('Complaint not found', 404)
    }

    // Validate assignment if provided
    let assignmentId: Types.ObjectId | undefined
    if (data.assignmentId) {
      const assignment = await Assignment.findById(data.assignmentId)
      if (!assignment) {
        throw new AppError('Assignment not found', 404)
      }
      assignmentId = new Types.ObjectId(data.assignmentId)
    }

    // Validate assignee exists
    const assignee = await User.findById(data.assignedTo)
    if (!assignee) {
      throw new AppError('Assignee user not found', 404)
    }

    // Validate assigner exists
    const assigner = await User.findById(assignedBy)
    if (!assigner) {
      throw new AppError('Assigner user not found', 404)
    }

    // Validate department if provided
    let departmentId: Types.ObjectId | undefined
    if (data.departmentId) {
      const department = await Department.findById(data.departmentId)
      if (!department) {
        throw new AppError('Department not found', 404)
      }
      departmentId = new Types.ObjectId(data.departmentId)
    }

    const workOrder = await WorkOrderModel.create({
      complaint: new Types.ObjectId(data.complaintId),
      assignment: assignmentId,
      assignedTo: new Types.ObjectId(data.assignedTo),
      assignedBy: new Types.ObjectId(assignedBy),
      department: departmentId,
      title: data.title,
      description: data.description ?? null,
      status: data.status ?? 'PENDING',
      deadline: new Date(data.deadline),
      notes: data.notes ?? null,
    })

    return workOrder as unknown as IWorkOrder
  }

  async getWorkOrders(
    filters: WorkOrderFilters,
  ): Promise<PaginatedWorkOrders> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}

    if (filters.status) {
      query.status = filters.status
    }
    if (filters.assignedTo) {
      query.assignedTo = new Types.ObjectId(filters.assignedTo)
    }
    if (filters.assignedBy) {
      query.assignedBy = new Types.ObjectId(filters.assignedBy)
    }
    if (filters.complaintId) {
      query.complaint = new Types.ObjectId(filters.complaintId)
    }
    if (filters.assignmentId) {
      query.assignment = new Types.ObjectId(filters.assignmentId)
    }
    if (filters.departmentId) {
      query.department = new Types.ObjectId(filters.departmentId)
    }

    const [workOrders, total] = await Promise.all([
      WorkOrderModel.find(query)
        .populate('complaint', 'description status severity')
        .populate('assignment', 'status')
        .populate('assignedTo', 'email role profile')
        .populate('assignedBy', 'email role profile')
        .populate('department', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      WorkOrderModel.countDocuments(query),
    ])

    return {
      workOrders: workOrders as unknown as WorkOrder[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getWorkOrderById(id: string): Promise<IWorkOrder | null> {
    const workOrder = await WorkOrderModel.findById(id)
      .populate('complaint', 'description status severity')
      .populate('assignment', 'status')
      .populate('assignedTo', 'email role profile')
      .populate('assignedBy', 'email role profile')
      .populate('department', 'name code')
      .lean()
    return (workOrder ?? null) as IWorkOrder | null
  }

  async getWorkOrdersByComplaint(complaintId: string): Promise<IWorkOrder[]> {
    const workOrders = await WorkOrderModel.find({
      complaint: new Types.ObjectId(complaintId),
    })
      .populate('assignedTo', 'email role profile')
      .populate('assignedBy', 'email role profile')
      .sort({ createdAt: -1 })
      .lean()
    return workOrders as unknown as IWorkOrder[]
  }

  async getWorkOrdersByUser(userId: string): Promise<IWorkOrder[]> {
    const workOrders = await WorkOrderModel.find({
      assignedTo: new Types.ObjectId(userId),
    })
      .populate('complaint', 'description status severity')
      .populate('assignedBy', 'email role profile')
      .sort({ createdAt: -1 })
      .lean()
    return workOrders as unknown as IWorkOrder[]
  }

  async updateWorkOrder(
    id: string,
    data: UpdateWorkOrderInput,
  ): Promise<IWorkOrder | null> {
    const updateData: Record<string, unknown> = { ...data }

    if (data.assignmentId) {
      const assignment = await Assignment.findById(data.assignmentId)
      if (!assignment) {
        throw new AppError('Assignment not found', 404)
      }
      updateData.assignment = new Types.ObjectId(data.assignmentId)
    }

    if (data.assignedTo) {
      const assignee = await User.findById(data.assignedTo)
      if (!assignee) {
        throw new AppError('Assignee user not found', 404)
      }
      updateData.assignedTo = new Types.ObjectId(data.assignedTo)
    }

    if (data.departmentId) {
      const department = await Department.findById(data.departmentId)
      if (!department) {
        throw new AppError('Department not found', 404)
      }
      updateData.department = new Types.ObjectId(data.departmentId)
    }

    // Auto-set completedAt when status transitions to COMPLETED
    if (data.status === 'COMPLETED' && !updateData.completedAt) {
      updateData.completedAt = new Date()
    }

    const workOrder = await WorkOrderModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true },
    ).lean()

    return (workOrder ?? null) as IWorkOrder | null
  }

  async deleteWorkOrder(id: string): Promise<boolean> {
    const result = await WorkOrderModel.findByIdAndDelete(id)
    return !!result
  }
}

export const workOrderService = new WorkOrderService()
