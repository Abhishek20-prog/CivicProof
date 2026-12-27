import { Types } from 'mongoose'
import { cloudinary } from '../../config/cloudinary'
import { env } from '../../config/environment'
import { AppError } from '../../middleware/error.middleware'
import { User } from '../users/user.model'
import { AuditLog } from './audit-log.model'
import {
  VerificationApplication,
  IVerificationApplication,
} from './verification.model'
import type {
  ApplicationStatus,
  VerificationRole,
} from './verification.types'
import type {
  ReviewDecisionInput,
  UpsertApplicationInput,
} from './verification.validation'

const PRIVATE_FOLDER = 'civicproof/verification-private'
const SIGNED_URL_TTL_SECONDS = 60
const REJECTED_RETENTION_DAYS = 30

export class VerificationService {
  async getPrivateUploadSignature(userId: string) {
    const timestamp = Math.round(Date.now() / 1000)
    const folder = `${PRIVATE_FOLDER}/${userId}`
    const type = 'authenticated'

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder, type },
      env.cloudinaryApiSecret,
    )

    return {
      signature,
      timestamp,
      cloudName: env.cloudinaryCloudName,
      apiKey: env.cloudinaryApiKey,
      folder,
      type,
    }
  }

  async getMyApplication(userId: string): Promise<IVerificationApplication | null> {
    return VerificationApplication.findOne({ userId: new Types.ObjectId(userId) }).lean()
  }

  async upsertApplication(
    userId: string,
    input: UpsertApplicationInput,
    submit: boolean,
  ): Promise<IVerificationApplication> {
    const existing = await VerificationApplication.findOne({
      userId: new Types.ObjectId(userId),
    })

    if (
      existing &&
      !['DRAFT', 'ADDITIONAL_INFO_REQUIRED', 'REJECTED'].includes(existing.status)
    ) {
      throw new AppError(
        `Application cannot be modified while status is ${existing.status}`,
        409,
      )
    }

    const nextStatus: ApplicationStatus = submit ? 'SUBMITTED' : 'DRAFT'
    const docsWithDelivery = input.documents.map((d) => ({
      ...d,
      deliveryType: 'authenticated' as const,
    }))

    const application = await VerificationApplication.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      {
        $set: {
          requestedRole: input.requestedRole,
          status: nextStatus,
          personalInfo: input.personalInfo,
          employmentInfo: input.employmentInfo,
          documents: docsWithDelivery,
          declarationAccepted: input.declarationAccepted,
          consentAccepted: input.consentAccepted,
          submittedAt: submit ? new Date() : existing?.submittedAt ?? null,
          retentionDeleteAt: null,
        },
      },
      { new: true, upsert: true, runValidators: true },
    )

    // Keep user role as CITIZEN; only update verification tracking metadata
    await User.findByIdAndUpdate(userId, {
      $set: {
        requestedRole: input.requestedRole,
        verificationStatus: submit ? 'PENDING' : 'NONE',
      },
    })

    await AuditLog.create({
      actorId: new Types.ObjectId(userId),
      actorRole: 'CITIZEN',
      action: submit
        ? 'VERIFICATION_APPLICATION_SUBMITTED'
        : 'VERIFICATION_APPLICATION_DRAFT_SAVED',
      targetType: 'VERIFICATION_APPLICATION',
      targetId: String(application._id),
      metadata: { requestedRole: input.requestedRole, status: nextStatus },
    })

    return application
  }

  async listApplications(status?: ApplicationStatus, requestedRole?: VerificationRole) {
    const query: Record<string, unknown> = {}
    if (status) query.status = status
    if (requestedRole) query.requestedRole = requestedRole

    return VerificationApplication.find(query)
      .populate('userId', 'email role accountStatus')
      .sort({ submittedAt: -1, createdAt: -1 })
      .lean()
  }

  async getSignedDocumentUrl(
    applicationId: string,
    cloudinaryPublicId: string,
    reviewerId: string,
    reviewerRole: string,
  ): Promise<{ signedUrl: string; expiresInSeconds: number }> {
    const application = await VerificationApplication.findById(applicationId)
    if (!application) {
      throw new AppError('Verification application not found', 404)
    }

    const ownsDoc = application.documents.some(
      (d) => d.cloudinaryPublicId === cloudinaryPublicId,
    )
    if (!ownsDoc) {
      throw new AppError('Document does not belong to this application', 404)
    }

    const expiresAt = Math.floor(Date.now() / 1000) + SIGNED_URL_TTL_SECONDS
    const signedUrl = cloudinary.url(cloudinaryPublicId, {
      type: 'authenticated',
      sign_url: true,
      secure: true,
      expires_at: expiresAt,
    })

    await AuditLog.create({
      actorId: new Types.ObjectId(reviewerId),
      actorRole: reviewerRole,
      action: 'VERIFICATION_DOCUMENT_ACCESSED',
      targetType: 'VERIFICATION_DOCUMENT',
      targetId: applicationId,
      metadata: { cloudinaryPublicId, expiresInSeconds: SIGNED_URL_TTL_SECONDS },
    })

    return { signedUrl, expiresInSeconds: SIGNED_URL_TTL_SECONDS }
  }

  async reviewApplication(
    applicationId: string,
    reviewerId: string,
    reviewerRole: string,
    decision: ReviewDecisionInput,
  ): Promise<IVerificationApplication> {
    const application = await VerificationApplication.findById(applicationId)
    if (!application) {
      throw new AppError('Verification application not found', 404)
    }

    if (String(application.userId) === reviewerId) {
      throw new AppError('Applicants cannot review or approve their own application', 403)
    }

    if (decision.status === 'REJECTED' && !decision.rejectionReason?.trim()) {
      throw new AppError('A rejection reason is required when rejecting an application', 400)
    }

    application.status = decision.status
    application.reviewNotes = decision.reviewNotes?.trim() || null
    application.rejectionReason =
      decision.status === 'REJECTED' ? decision.rejectionReason?.trim() || null : null
    application.reviewedBy = new Types.ObjectId(reviewerId)
    application.reviewedAt = new Date()

    if (decision.status === 'REJECTED') {
      const deleteAt = new Date()
      deleteAt.setDate(deleteAt.getDate() + REJECTED_RETENTION_DAYS)
      application.retentionDeleteAt = deleteAt
    } else {
      application.retentionDeleteAt = null
    }

    await application.save()

    if (decision.status === 'APPROVED') {
      await User.findByIdAndUpdate(application.userId, {
        $set: {
          role: application.requestedRole,
          verificationStatus: 'APPROVED',
        },
      })

      await AuditLog.create({
        actorId: new Types.ObjectId(reviewerId),
        actorRole: reviewerRole,
        action: 'USER_ROLE_GRANTED',
        targetType: 'USER_ROLE',
        targetId: String(application.userId),
        metadata: {
          grantedRole: application.requestedRole,
          applicationId: String(application._id),
        },
      })
    } else {
      const mappedStatus =
        decision.status === 'UNDER_REVIEW'
          ? 'UNDER_REVIEW'
          : decision.status === 'ADDITIONAL_INFO_REQUIRED'
            ? 'ADDITIONAL_INFO_REQUIRED'
            : 'REJECTED'

      await User.findByIdAndUpdate(application.userId, {
        $set: { verificationStatus: mappedStatus },
      })
    }

    await AuditLog.create({
      actorId: new Types.ObjectId(reviewerId),
      actorRole: reviewerRole,
      action: `VERIFICATION_APPLICATION_${decision.status}`,
      targetType: 'VERIFICATION_APPLICATION',
      targetId: String(application._id),
      metadata: {
        applicantId: String(application.userId),
        requestedRole: application.requestedRole,
      },
    })

    return application
  }

  async listAuditLogs(limit = 50) {
    const safeLimit = Math.min(Math.max(limit, 1), 100)
    return AuditLog.find()
      .populate('actorId', 'email role profile')
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .lean()
  }
}

export const verificationService = new VerificationService()
