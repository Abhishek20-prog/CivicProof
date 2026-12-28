import mongoose, { Types } from 'mongoose'
import { Evidence as EvidenceModel, IEvidence } from './evidence.model'
import { Complaint } from '../complaints/complaints.model'
import { User } from '../users/user.model'
import {
  UploadEvidenceInput,
  PrivacyScreeningInput,
} from './evidence.validation'
import {
  Evidence,
  EvidenceFilters,
  PaginatedEvidence,
} from './evidence.types'
import { AppError } from '../../middleware/error.middleware'
import { enqueueEvidenceScreening } from '../../jobs/queues'
import { cloudinary } from '../../config/cloudinary'
import { env } from '../../config/environment'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

export class EvidenceService {
  async uploadEvidence(
    data: UploadEvidenceInput,
    uploadedBy: string,
  ): Promise<IEvidence> {
    // Validate complaint exists
    const complaint = await Complaint.findById(data.complaintId)
    if (!complaint) {
      throw new AppError('Complaint not found', 404)
    }

    // Validate uploader exists
    const uploader = await User.findById(uploadedBy)
    if (!uploader) {
      throw new AppError('Uploader user not found', 404)
    }

    const evidence = await EvidenceModel.create({
      complaint: new Types.ObjectId(data.complaintId),
      uploadedBy: new Types.ObjectId(uploadedBy),
      originalName: data.originalName,
      fileSize: data.fileSize,
      mimeType: data.mimeType,
      cloudinaryPublicId: data.cloudinaryPublicId,
      secureUrl: data.secureUrl,
      width: data.width ?? null,
      height: data.height ?? null,
      location: data.location ?? null,
      locationSource: data.locationSource ?? null,
      locationAccuracy: data.locationAccuracy ?? null,
      locationAddress: data.locationAddress ?? null,
      locationCapturedAt: data.locationCapturedAt ? new Date(data.locationCapturedAt) : null,
      privacyScreeningStatus: 'PENDING',
    })

    void enqueueEvidenceScreening(String(evidence._id))

    return evidence as unknown as IEvidence
  }

  async getEvidence(
    filters: EvidenceFilters,
  ): Promise<PaginatedEvidence> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}

    if (filters.complaintId) {
      query.complaint = new Types.ObjectId(filters.complaintId)
    }
    if (filters.uploadedBy) {
      query.uploadedBy = new Types.ObjectId(filters.uploadedBy)
    }
    if (filters.privacyScreeningStatus) {
      query.privacyScreeningStatus = filters.privacyScreeningStatus
    }

    const [evidence, total] = await Promise.all([
      EvidenceModel.find(query)
        .populate('complaint', 'description status')
        .populate('uploadedBy', 'email role profile')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      EvidenceModel.countDocuments(query),
    ])

    return {
      evidence: evidence as unknown as Evidence[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getEvidenceById(id: string): Promise<IEvidence | null> {
    const evidence = await EvidenceModel.findById(id)
      .populate('complaint', 'description status')
      .populate('uploadedBy', 'email role profile')
      .lean()
    return (evidence ?? null) as IEvidence | null
  }

  async getEvidenceByComplaint(complaintId: string): Promise<IEvidence[]> {
    const evidence = await EvidenceModel.find({
      complaint: new Types.ObjectId(complaintId),
    })
      .populate('uploadedBy', 'email role profile')
      .sort({ createdAt: -1 })
      .lean()
    return evidence as unknown as IEvidence[]
  }

  async runPrivacyScreening(
    id: string,
    screening: PrivacyScreeningInput,
  ): Promise<IEvidence | null> {
    const evidence = await EvidenceModel.findByIdAndUpdate(
      id,
      {
        privacyScreeningStatus: screening.status,
        privacyScreeningNotes: screening.notes ?? null,
      },
      { new: true, runValidators: true },
    ).lean()

    return (evidence ?? null) as IEvidence | null
  }

  async deleteEvidence(id: string): Promise<boolean> {
    const result = await EvidenceModel.findByIdAndDelete(id)
    if (!result) {
      return false
    }

    if (
      result.cloudinaryPublicId &&
      env.cloudinaryApiSecret &&
      env.cloudinaryApiSecret !== 'test-secret' &&
      !env.cloudinaryApiSecret.includes('*')
    ) {
      try {
        await cloudinary.uploader.destroy(result.cloudinaryPublicId)
      } catch {
        // Best-effort remote cleanup; MongoDB record is already removed
      }
    }

    return true
  }
}

export const evidenceService = new EvidenceService()
