import { Types } from 'mongoose'
import { Escalation as EscalationModel } from './escalations.model'
import { Complaint } from '../complaints/complaints.model'
import { User } from '../users/user.model'
import { AppError } from '../../middleware/error.middleware'
import { Escalation, EscalationFilters, PaginatedEscalations } from './escalations.types'
import { CreateEscalationInput, UpdateEscalationInput } from './escalations.validation'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

export class EscalationService {
  async createEscalation(data: CreateEscalationInput, raisedBy: string): Promise<Escalation> {
    const complaint = await Complaint.findById(data.complaintId).lean()
    if (!complaint) throw new AppError('Complaint not found', 404)

    const openExisting = await EscalationModel.findOne({
      complaint: new Types.ObjectId(data.complaintId),
      status: { $in: ['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS'] },
    })
    if (openExisting) {
      throw new AppError('An open escalation already exists for this complaint', 409)
    }

    const escalation = await EscalationModel.create({
      complaint: new Types.ObjectId(data.complaintId),
      raisedBy: new Types.ObjectId(raisedBy),
      reason: data.reason.trim(),
      description: data.description ?? null,
      priority: data.priority,
      escalatedTo: data.escalatedTo ? new Types.ObjectId(data.escalatedTo) : null,
      status: 'OPEN',
    })
    return escalation as unknown as Escalation
  }

  async updateEscalation(id: string, data: UpdateEscalationInput, actorId: string): Promise<Escalation | null> {
    if (!Types.ObjectId.isValid(id)) throw new AppError('Invalid escalation ID', 400)
    const escalation = await EscalationModel.findById(id).lean()
    if (!escalation) return null

    if (escalation.status === 'RESOLVED' || escalation.status === 'REJECTED') {
      throw new AppError('Resolved or rejected escalations cannot be updated', 409)
    }

    const update: Record<string, unknown> = {}
    if (data.reason !== undefined) update.reason = data.reason.trim()
    if (data.description !== undefined) update.description = data.description ?? null
    if (data.priority !== undefined) update.priority = data.priority
    if (data.status !== undefined) update.status = data.status
    if (data.resolutionNotes !== undefined) update.resolutionNotes = data.resolutionNotes ?? null
    if (data.status === 'RESOLVED' || data.status === 'REJECTED') {
      update.resolvedBy = new Types.ObjectId(actorId)
      update.resolvedAt = new Date()
    }

    const updated = await EscalationModel.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean()
    return (updated ?? null) as unknown as Escalation | null
  }

  async getEscalationById(id: string): Promise<Escalation | null> {
    if (!Types.ObjectId.isValid(id)) throw new AppError('Invalid escalation ID', 400)
    const escalation = await EscalationModel.findById(id)
      .populate('complaint', 'description status severity')
      .populate('raisedBy', 'email profile')
      .populate('escalatedTo', 'email profile')
      .populate('resolvedBy', 'email profile')
    return (escalation ?? null) as unknown as Escalation | null
  }

  async getEscalationsByComplaint(complaintId: string): Promise<Escalation[]> {
    if (!Types.ObjectId.isValid(complaintId)) throw new AppError('Invalid complaint ID', 400)
    const escalations = await EscalationModel.find({ complaint: new Types.ObjectId(complaintId) })
      .populate('raisedBy', 'email profile')
      .populate('escalatedTo', 'email profile')
      .sort({ createdAt: -1 })
    return escalations as unknown as Escalation[]
  }

  async listEscalations(filters: EscalationFilters): Promise<PaginatedEscalations> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}
    if (filters.complaintId) query.complaint = new Types.ObjectId(filters.complaintId)
    if (filters.raisedBy) query.raisedBy = new Types.ObjectId(filters.raisedBy)
    if (filters.status) query.status = filters.status
    if (filters.priority) query.priority = filters.priority

    const [escalations, total] = await Promise.all([
      EscalationModel.find(query)
        .populate('complaint', 'description status severity')
        .populate('raisedBy', 'email profile')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      EscalationModel.countDocuments(query),
    ])

    return {
      escalations: escalations as unknown as Escalation[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }
}

export const escalationService = new EscalationService()
