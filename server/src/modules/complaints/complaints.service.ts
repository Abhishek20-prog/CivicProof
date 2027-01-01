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
import { Department, DepartmentCategory } from '../departments/departments.model'
import { User } from '../users/user.model'
import { workOrderService } from '../work-orders/work-orders.service'
import { AppError } from '../../middleware/error.middleware'
import { enqueueComplaintNotification } from '../../jobs/queues'
import { scheduleReminderJobs } from '../../jobs/reminders'

import { IUser } from '../users/user.types'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const DUPLICATE_TIME_WINDOW_DAYS = 30
const DAILY_SUBMISSION_LIMIT = 5
const DUPLICATE_PROXIMITY_METERS = 100

export interface ComplaintQueryContext {
  userId: string
  role: string
  departmentId?: string | null
}

const PROFANITY_TERMS = [
  'fuck',
  'shit',
  'asshole',
  'bastard',
  'bitch',
  'damn',
  'dick',
  'crap',
]

const URL_PATTERN = /https?:\/\/|www\./i

function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase()
  return PROFANITY_TERMS.some((term) => {
    const re = new RegExp(`\\b${term}\\b`, 'i')
    return re.test(lower)
  })
}

function countUrlOccurrences(text: string): number {
  const matches = text.match(/https?:\/\/[^\s]+|www\.[^\s]+/gi)
  return matches ? matches.length : 0
}

export class ComplaintService {
  async createComplaint(
    data: CreateComplaintInput,
    citizenId: string,
    citizenName: string | null,
  ): Promise<IComplaint> {
    // --- Abuse detection: profanity filter ---
    if (containsProfanity(data.description)) {
      throw new AppError(
        'Complaint description contains inappropriate language',
        400,
      )
    }

    // --- Abuse detection: link spam ---
    const urlCount = countUrlOccurrences(data.description)
    if (urlCount > 2) {
      throw new AppError('Too many links in complaint description', 400)
    }

    // --- Abuse detection: rate limit per citizen per day ---
    const todayStart = startOfDay(new Date())
    const todayCount = await ComplaintModel.countDocuments({
      citizenId: new Types.ObjectId(citizenId),
      createdAt: { $gte: todayStart },
    })
    if (todayCount >= DAILY_SUBMISSION_LIMIT) {
      throw new AppError(
        `Daily complaint submission limit (${DAILY_SUBMISSION_LIMIT}) reached`,
        429,
      )
    }

    // --- Abuse detection: repeated identical submissions (spam heuristic) ---
    const windowStart = new Date()
    windowStart.setDate(windowStart.getDate() - DUPLICATE_TIME_WINDOW_DAYS)

    const identicalCount = await ComplaintModel.countDocuments({
      citizenId: new Types.ObjectId(citizenId),
      description: data.description.trim(),
      createdAt: { $gte: windowStart },
    })
    if (identicalCount >= 1) {
      throw new AppError(
        'A similar complaint was already submitted recently',
        409,
      )
    }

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

    // --- Duplicate detection: same category + within ~100m radius within 30-day window ---
    if (data.location?.coordinates) {
      const [lon, lat] = data.location.coordinates
      // Ensure the geospatial index exists before running $nearSphere.
      await ComplaintModel.syncIndexes()
      const nearbyDuplicate = await ComplaintModel.findOne({
        category: new Types.ObjectId(data.category),
        createdAt: { $gte: windowStart },
        location: {
          $nearSphere: {
            $geometry: { type: 'Point', coordinates: [lon, lat] },
            $maxDistance: DUPLICATE_PROXIMITY_METERS,
          },
        },
      })
      if (nearbyDuplicate) {
        throw new AppError(
          'A similar complaint was already submitted nearby recently',
          409,
        )
      }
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
    context?: ComplaintQueryContext,
  ): Promise<PaginatedComplaints> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}

    // Department scoping: non-HIGHER_AUTHORITY users see only their department's complaints
    if (context && context.role !== 'HIGHER_AUTHORITY' && context.departmentId) {
      query.department = new Types.ObjectId(context.departmentId)
    } else if (filters.department) {
      query.department = new Types.ObjectId(filters.department)
    }

    if (filters.status) {
      query.status = filters.status
    }
    if (filters.severity) {
      query.severity = filters.severity
    }
    if (filters.category) {
      query.category = new Types.ObjectId(filters.category)
    }
    // Citizens see only their own complaints
    if (context && context.role === 'CITIZEN') {
      query.citizenId = new Types.ObjectId(context.userId)
    } else if (filters.citizenId) {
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
    context?: ComplaintQueryContext,
  ): Promise<IComplaint | null> {
    // Department scoping: AUTHORITY users can only update complaints in their department
    if (context && context.role !== 'HIGHER_AUTHORITY' && context.departmentId) {
      const existing = await ComplaintModel.findById(id).lean()
      if (existing && String(existing.department) !== context.departmentId) {
        throw new AppError('Forbidden: complaint belongs to another department', 403)
      }
    }

    const updateData: Record<string, unknown> = { ...data }

    if (data.status === 'RESOLVED' || data.status === 'REJECTED' || data.status === 'CLOSED') {
      updateData.resolvedAt = new Date()
      updateData.resolvedBy = new Types.ObjectId(updatedBy)
    }

    const complaint = await ComplaintModel.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).lean()

    // Automatically trigger work order generation or status synchronization when assigned
    if (complaint && data.status === 'ASSIGNED') {
      try {
        // Check if a work order already exists for this complaint
        const existingWos = await workOrderService.getWorkOrders({ complaintId: id })
        if (existingWos.workOrders.length === 0) {
          // Find an active staff member in the department to assign to, or assign to updater temporarily
          const departmentIdStr = String(complaint.department)
          const worker = await User.findOne({ departmentId: new Types.ObjectId(departmentIdStr), role: { $in: ['FIELD_WORKER', 'SUPERVISOR', 'AUTHORITY'] } })
          const assignedToId = worker ? String(worker._id) : updatedBy

          const deadline = new Date()
          deadline.setDate(deadline.getDate() + 3) // 3-day default SLA

          await workOrderService.createWorkOrder(
            {
              complaintId: id,
              assignedTo: assignedToId,
              departmentId: departmentIdStr,
              title: `Work Order for Complaint: ${complaint.description.substring(0, 30)}...`,
              description: complaint.description,
              deadline: deadline.toISOString(),
              status: 'ASSIGNED',
            },
            updatedBy,
          )
        }
      } catch (err) {
        // Log error but don't block complaint status update
        console.error('Failed to auto-create work order upon assignment:', err)
      }
    }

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
