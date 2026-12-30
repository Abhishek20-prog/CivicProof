import { Types } from 'mongoose'
import { Complaint as ComplaintModel, IComplaint } from './complaints.model'
import {
  CreateComplaintInput,
  UpdateComplaintInput,
} from './complaints.validation'
import {
  Complaint,
  ComplaintFilters,
  PaginatedComplaints,
} from './complaints.types'
import { Department } from '../departments/departments.model'
import { DepartmentCategory } from '../departments/departments.model'
import { AppError } from '../../middleware/error.middleware'
import { enqueueComplaintNotification } from '../../jobs/queues'
import { scheduleReminderJobs } from '../../jobs/reminders'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const DUPLICATE_TIME_WINDOW_DAYS = 30

export class ComplaintService {
  async createComplaint(
    data: CreateComplaintInput,
    citizenId: string,
    citizenName: string | null,
  ): Promise<IComplaint> {
    // Validate department exists
    const department = await Department.findById(data.department)
    if (!department) {
      throw new AppError('Department not found', 404)
    }

    // Validate category exists and belongs to department
    const category = await DepartmentCategory.findById(data.category)
    if (!category) {
      throw new AppError('Category not found', 404)
    }

    // Duplicate detection: same citizen + description match within time window
    const windowStart = new Date()
    windowStart.setDate(windowStart.getDate() - DUPLICATE_TIME_WINDOW_DAYS)

    const existing = await ComplaintModel.findOne({
      citizenId: new Types.ObjectId(citizenId),
      description: data.description.trim(),
      createdAt: { $gte: windowStart },
    })

    if (existing) {
      throw new AppError(
        'A similar complaint was already submitted recently',
        409,
      )
    }

    const complaint = await ComplaintModel.create({
      citizenId: new Types.ObjectId(citizenId),
      citizenName: citizenName ?? null,
      department: new Types.ObjectId(data.department),
      category: new Types.ObjectId(data.category),
      description: data.description.trim(),
      severity: data.severity ?? 'MEDIUM',
      status: 'PENDING',
      location: data.location ?? null,
      evidenceUrls: data.evidenceUrls ?? [],
    })

    void enqueueComplaintNotification({
      complaintId: String(complaint._id),
      citizenId,
      event: 'COMPLAINT_CREATED',
      status: complaint.status,
    })

    void scheduleReminderJobs(String(complaint._id), citizenId, (complaint as any).createdAt ?? new Date())

    return complaint
  }

  async getComplaints(
    filters: ComplaintFilters,
  ): Promise<PaginatedComplaints> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}

    if (filters.status) {
      query.status = filters.status
    }
    if (filters.severity) {
      query.severity = filters.severity
    }
    if (filters.department) {
      query.department = new Types.ObjectId(filters.department)
    }
    if (filters.category) {
      query.category = new Types.ObjectId(filters.category)
    }
    if (filters.citizenId) {
      query.citizenId = new Types.ObjectId(filters.citizenId)
    }
    if (filters.search) {
      query.$or = [
        { description: { $regex: filters.search, $options: 'i' } },
        { citizenName: { $regex: filters.search, $options: 'i' } },
      ]
    }

    const [complaints, total] = await Promise.all([
      ComplaintModel.find(query)
        .populate('department', 'name code')
        .populate('category', 'name slug')
        .populate('citizenId', 'email profile')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ComplaintModel.countDocuments(query),
    ])

    const normalizedComplaints = complaints.map((c) => ({
      ...c,
      id: String(c._id),
    }))

    return {
      complaints: normalizedComplaints as unknown as Complaint[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getComplaintById(id: string): Promise<IComplaint | null> {
    const complaint = await ComplaintModel.findById(id)
      .populate('department', 'name code')
      .populate('category', 'name slug')
      .populate('citizenId', 'email profile')
      .populate('resolvedBy', 'email profile')
      .lean()
    return (complaint ?? null) as IComplaint | null
  }

  async getComplaintsByCitizen(
    citizenId: string,
    filters: ComplaintFilters,
  ): Promise<PaginatedComplaints> {
    return this.getComplaints({ ...filters, citizenId })
  }

  async updateComplaint(
    id: string,
    data: UpdateComplaintInput,
    updatedBy: string,
  ): Promise<IComplaint | null> {
    const updateData: Record<string, unknown> = { ...data }

    if (data.status === 'RESOLVED' || data.status === 'REJECTED' || data.status === 'CLOSED') {
      updateData.resolvedAt = new Date()
      updateData.resolvedBy = new Types.ObjectId(updatedBy)
    }

    const complaint = await ComplaintModel.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).lean()

    if (complaint && data.status) {
      void enqueueComplaintNotification({
        complaintId: String(complaint._id),
        citizenId: String(complaint.citizenId),
        event: 'COMPLAINT_STATUS_UPDATED',
        status: complaint.status,
      })
    }

    return (complaint ?? null) as IComplaint | null
  }

  async deleteComplaint(id: string): Promise<boolean> {
    const result = await ComplaintModel.findByIdAndDelete(id)
    return !!result
  }

  async markAsDuplicate(
    id: string,
    originalComplaintId: string,
  ): Promise<IComplaint | null> {
    const complaint = await ComplaintModel.findByIdAndUpdate(
      id,
      {
        status: 'REJECTED',
        duplicateOf: new Types.ObjectId(originalComplaintId),
        resolutionNotes: `Marked as duplicate of complaint ${originalComplaintId}`,
      },
      { new: true, runValidators: true },
    ).lean()

    return (complaint ?? null) as IComplaint | null
  }
}

export const complaintService = new ComplaintService()
