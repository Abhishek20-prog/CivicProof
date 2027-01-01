import { Types } from 'mongoose'
import { ResolutionIntegrity, IResolutionIntegrity } from './rie.model'
import { Complaint } from '../complaints/complaints.model'
import { Evidence } from '../evidence/evidence.model'
import { AppError } from '../../middleware/error.middleware'
import {
  RieScoreComponent,
  ResolutionIntegrityStatus,
} from './rie.types'
import {
  RieScoreComputeInput,
  RieVerifyInput,
} from './rie.validation'

const RIE_THRESHOLD = 70

// Evidence completeness weighting (max 40 points)
const EVIDENCE_MAX_POINTS = 40
const EVIDENCE_PER_ITEM_POINTS = 10
const EVIDENCE_LOCATION_POINTS = 10
const EVIDENCE_DESCRIPTION_POINTS = 20

// Resolution confirmation weighting (max 40 points)
const RESOLUTION_MAX_POINTS = 40
const RESOLUTION_AUTHORITY_POINTS = 20
const RESOLUTION_CITIZEN_POINTS = 20

// Citizen satisfaction survey weighting (max 20 points)
const SATISFACTION_MAX_POINTS = 20

export class RieService {
  /**
   * Compute the Resolution Integrity score (0–100) for a complaint.
   *
   * Components:
   *  - Evidence completeness: 0–40 (up to 3 evidence items at 10 pts each,
   *    plus 10 pts for location, plus up to 20 pts for description present)
   *  - Resolution confirmation: 0–40 (authority 20 pts + citizen 20 pts)
   *  - Citizen satisfaction survey: 0–20 (optional; 0 when no survey yet)
   */
  computeScore(
    input: RieScoreComputeInput,
  ): {
    score: number
    components: Record<RieScoreComponent, number>
    thresholdMet: boolean
    integrityStatus: ResolutionIntegrityStatus
  } {
    const evidenceCompleteness = this.computeEvidenceCompleteness(input)
    const resolutionConfirmation = this.computeResolutionConfirmation(input)
    const citizenSatisfaction = this.computeCitizenSatisfaction(input)

    const score = evidenceCompleteness + resolutionConfirmation + citizenSatisfaction
    const thresholdMet = score >= RIE_THRESHOLD
    const integrityStatus = thresholdMet
      ? 'INTEGRITY_VERIFIED'
      : 'INTEGRITY_UNVERIFIED'

    return {
      score,
      components: {
        evidenceCompleteness,
        resolutionConfirmation,
        citizenSatisfaction,
      },
      thresholdMet,
      integrityStatus,
    }
  }

  private computeEvidenceCompleteness(input: RieScoreComputeInput): number {
    let points = 0

    // Up to 3 evidence items, 10 points each
    points += Math.min(input.evidenceCount, 3) * EVIDENCE_PER_ITEM_POINTS

    // Location presence
    if (input.hasLocation) {
      points += EVIDENCE_LOCATION_POINTS
    }

    // Description presence
    if (input.hasDescription) {
      points += EVIDENCE_DESCRIPTION_POINTS
    }

    return Math.min(points, EVIDENCE_MAX_POINTS)
  }

  private computeResolutionConfirmation(
    input: RieScoreComputeInput,
  ): number {
    let points = 0

    if (input.authorityConfirmed) {
      points += RESOLUTION_AUTHORITY_POINTS
    }

    if (input.citizenConfirmed) {
      points += RESOLUTION_CITIZEN_POINTS
    }

    return Math.min(points, RESOLUTION_MAX_POINTS)
  }

  private computeCitizenSatisfaction(
    input: RieScoreComputeInput,
  ): number {
    if (!input.hasSurvey) {
      return 0
    }

    // A satisfied citizen earns the full survey points; otherwise 0.
    // Rating can be used for finer granularity in future stages.
    return input.satisfied ? SATISFACTION_MAX_POINTS : 0
  }

  /**
   * Compute and persist the Resolution Integrity record for a complaint.
   * Creates or updates the record tied to complaintId.
   */
  async computeAndPersist(
    complaintId: string,
    input: RieScoreComputeInput,
  ): Promise<IResolutionIntegrity> {
    if (!Types.ObjectId.isValid(complaintId)) {
      throw new AppError('Invalid complaint ID', 400)
    }

    // Verify the complaint exists
    const complaint = await Complaint.findById(complaintId).lean()
    if (!complaint) {
      throw new AppError('Complaint not found', 404)
    }

    const result = this.computeScore(input)

    const record = await ResolutionIntegrity.findOneAndUpdate(
      { complaintId: new Types.ObjectId(complaintId) },
      {
        $set: {
          complaintId: new Types.ObjectId(complaintId),
          score: result.score,
          components: result.components,
          threshold: RIE_THRESHOLD,
          integrityStatus: result.integrityStatus,
          evidenceCompleteness: result.components.evidenceCompleteness,
          resolutionConfirmation: result.components.resolutionConfirmation,
          citizenSatisfaction: result.components.citizenSatisfaction,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).lean()

    if (!record) {
      throw new AppError('Failed to persist resolution integrity record', 500)
    }

    return record as unknown as IResolutionIntegrity
  }

  /**
   * Verify (or re-verify) a complaint's resolution integrity.
   * Requires AUTHORITY or HIGHER_AUTHORITY (enforced by routes); here we
   * record the verifiedBy/verifiedAt when the integrity is verified.
   */
  async verify(
    complaintId: string,
    verifiedBy: string,
    input: RieVerifyInput,
  ): Promise<IResolutionIntegrity> {
    if (!Types.ObjectId.isValid(complaintId)) {
      throw new AppError('Invalid complaint ID', 400)
    }

    const existing = await ResolutionIntegrity.findOne({
      complaintId: new Types.ObjectId(complaintId),
    }).lean()

    if (!existing) {
      throw new AppError('No resolution integrity record found for complaint', 404)
    }

    const update: Record<string, unknown> = {}

    if (existing.integrityStatus === 'INTEGRITY_VERIFIED' && !input.force) {
      throw new AppError('Resolution integrity already verified for this complaint', 409)
    }

    update.integrityStatus = 'INTEGRITY_VERIFIED'
    update.verifiedAt = new Date()
    update.verifiedBy = new Types.ObjectId(verifiedBy)

    const record = await ResolutionIntegrity.findOneAndUpdate(
      { complaintId: new Types.ObjectId(complaintId) },
      { $set: update },
      { new: true },
    ).lean()

    if (!record) {
      throw new AppError('Complaint not found', 404)
    }

    return record as unknown as IResolutionIntegrity
  }

  /**
   * Get the resolution integrity record for a complaint.
   */
  async getByComplaintId(
    complaintId: string,
  ): Promise<IResolutionIntegrity | null> {
    if (!Types.ObjectId.isValid(complaintId)) {
      throw new AppError('Invalid complaint ID', 400)
    }

    const record = await ResolutionIntegrity.findOne({
      complaintId: new Types.ObjectId(complaintId),
    }).lean()

    return (record ?? null) as unknown as IResolutionIntegrity | null
  }

  /**
   * List resolution integrity records with pagination and optional status filter.
   */
  async list(
    filters: {
      integrityStatus?: ResolutionIntegrityStatus
      page?: number
      limit?: number
    },
  ): Promise<{
    records: IResolutionIntegrity[]
    total: number
    page: number
    limit: number
    totalPages: number
  }> {
    const page = Math.max(filters.page ?? 1, 1)
    const limit = Math.min(Math.max(filters.limit ?? 20, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}
    if (filters.integrityStatus) {
      query.integrityStatus = filters.integrityStatus
    }

    const [records, total] = await Promise.all([
      ResolutionIntegrity.find(query)
        .sort({ score: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ResolutionIntegrity.countDocuments(query),
    ])

    return {
      records: records as unknown as IResolutionIntegrity[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  /**
   * Recompute the integrity score for a complaint based on current evidence
   * count (from the Evidence collection) and existing confirmation flags.
   * Useful when new evidence is uploaded or confirmation flags change.
   */
  async recomputeFromEvidence(
    complaintId: string,
    confirmation: {
      authorityConfirmed?: boolean
      citizenConfirmed?: boolean
      hasSurvey?: boolean
      satisfied?: boolean
    },
  ): Promise<IResolutionIntegrity> {
    if (!Types.ObjectId.isValid(complaintId)) {
      throw new AppError('Invalid complaint ID', 400)
    }

    const complaint = await Complaint.findById(complaintId).lean()
    if (!complaint) {
      throw new AppError('Complaint not found', 404)
    }

    const evidenceCount = await Evidence.countDocuments({
      complaint: new Types.ObjectId(complaintId),
    })

    const hasLocation = !!complaint.location
    const hasDescription = !!complaint.description

    return this.computeAndPersist(complaintId, {
      complaintId,
      evidenceCount,
      hasLocation,
      hasDescription,
      authorityConfirmed: confirmation.authorityConfirmed ?? false,
      citizenConfirmed: confirmation.citizenConfirmed ?? false,
      hasSurvey: confirmation.hasSurvey ?? false,
      satisfied: confirmation.satisfied ?? false,
    })
  }
}

export const rieService = new RieService()
