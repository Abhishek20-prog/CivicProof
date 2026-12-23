import { Types } from 'mongoose'
import { Assignment as AssignmentModel, IAssignment } from './assignments.model'
import { Complaint } from '../complaints/complaints.model'
import { User } from '../users/user.model'
import { Department } from '../departments/departments.model'
import {
  CreateAssignmentInput,
  UpdateAssignmentInput,
} from './assignments.validation'
import {
  Assignment,
  AssignmentFilters,
  PaginatedAssignments,
} from './assignments.types'
import { AppError } from '../../middleware/error.middleware'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

export class AssignmentService {
  async createAssignment(
    data: CreateAssignmentInput,
    assignedBy: string,
  ): Promise<IAssignment> {
    // Validate complaint exists
    const complaint = await Complaint.findById(data.complaintId)
    if (!complaint) {
      throw new AppError('Complaint not found', 404)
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

    // Check for existing non-cancelled assignment on this complaint
    const existing = await AssignmentModel.findOne({
      complaint: new Types.ObjectId(data.complaintId),
      status: { $ne: 'CANCELLED' },
    })
    if (existing) {
      throw new AppError(
        'Complaint already has an active assignment',
        409,
      )
    }

    const assignment = await AssignmentModel.create({
      complaint: new Types.ObjectId(data.complaintId),
      assignedTo: new Types.ObjectId(data.assignedTo),
      assignedBy: new Types.ObjectId(assignedBy),
      department: departmentId,
      status: data.status ?? 'ASSIGNED',
      notes: data.notes ?? null,
    })

    return assignment as unknown as IAssignment
  }

  async getAssignments(
    filters: AssignmentFilters,
  ): Promise<PaginatedAssignments> {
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
    if (filters.departmentId) {
      query.department = new Types.ObjectId(filters.departmentId)
    }

    const [assignments, total] = await Promise.all([
      AssignmentModel.find(query)
        .populate('complaint', 'description status')
        .populate('assignedTo', 'email role profile')
        .populate('assignedBy', 'email role profile')
        .populate('department', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AssignmentModel.countDocuments(query),
    ])

    return {
      assignments: assignments as unknown as Assignment[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getAssignmentById(id: string): Promise<IAssignment | null> {
    const assignment = await AssignmentModel.findById(id)
      .populate('complaint', 'description status')
      .populate('assignedTo', 'email role profile')
      .populate('assignedBy', 'email role profile')
      .populate('department', 'name code')
      .lean()
    return (assignment ?? null) as IAssignment | null
  }

  async getAssignmentsByComplaint(
    complaintId: string,
  ): Promise<IAssignment[]> {
    const assignments = await AssignmentModel.find({
      complaint: new Types.ObjectId(complaintId),
    })
      .populate('assignedTo', 'email role profile')
      .populate('assignedBy', 'email role profile')
      .sort({ createdAt: -1 })
      .lean()
    return assignments as unknown as IAssignment[]
  }

  async getAssignmentsByUser(userId: string): Promise<IAssignment[]> {
    const assignments = await AssignmentModel.find({
      assignedTo: new Types.ObjectId(userId),
    })
      .populate('complaint', 'description status')
      .populate('assignedBy', 'email role profile')
      .sort({ createdAt: -1 })
      .lean()
    return assignments as unknown as IAssignment[]
  }

  async updateAssignment(
    id: string,
    data: UpdateAssignmentInput,
  ): Promise<IAssignment | null> {
    const updateData: Record<string, unknown> = { ...data }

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

    const assignment = await AssignmentModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true },
    ).lean()

    return (assignment ?? null) as IAssignment | null
  }

  async deleteAssignment(id: string): Promise<boolean> {
    const result = await AssignmentModel.findByIdAndDelete(id)
    return !!result
  }
}

export const assignmentService = new AssignmentService()
