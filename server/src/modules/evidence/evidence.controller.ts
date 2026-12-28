import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { evidenceService } from './evidence.service'
import {
  uploadEvidenceSchema,
  privacyScreeningSchema,
  evidenceIdParamSchema,
  evidenceFiltersSchema,
} from './evidence.validation'
import { AppError } from '../../middleware/error.middleware'
import { cloudinary } from '../../config/cloudinary'
import { env } from '../../config/environment'

export class EvidenceController {
  async getUploadSignature(
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const timestamp = Math.round(Date.now() / 1000)
      const folder = 'civicproof/evidence'
      const signature = cloudinary.utils.api_sign_request(
        { timestamp, folder },
        env.cloudinaryApiSecret,
      )

      res.json({
        success: true,
        data: {
          signature,
          timestamp,
          cloudName: env.cloudinaryCloudName,
          apiKey: env.cloudinaryApiKey,
          folder,
        },
      })
    } catch (error) {
      next(error)
    }
  }
  async uploadEvidence(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = uploadEvidenceSchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const uploadedBy = req.user?._id?.toString()
      if (!uploadedBy) {
        next(new AppError('Unauthorized', 401))
        return
      }

      const evidence = await evidenceService.uploadEvidence(
        parsed.data,
        uploadedBy,
      )

      res.status(201).json({
        success: true,
        data: {
          id: evidence._id,
          complaintId: evidence.complaint,
          uploadedBy: evidence.uploadedBy,
          originalName: evidence.originalName,
          fileSize: evidence.fileSize,
          mimeType: evidence.mimeType,
          cloudinaryPublicId: evidence.cloudinaryPublicId,
          secureUrl: evidence.secureUrl,
          width: evidence.width,
          height: evidence.height,
          location: evidence.location,
          locationSource: evidence.locationSource,
          locationAccuracy: evidence.locationAccuracy,
          locationAddress: evidence.locationAddress,
          locationCapturedAt: evidence.locationCapturedAt,
          privacyScreeningStatus: evidence.privacyScreeningStatus,
          privacyScreeningNotes: evidence.privacyScreeningNotes,
          createdAt: (evidence as any).createdAt,
          updatedAt: (evidence as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getEvidence(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = evidenceFiltersSchema.safeParse(req.query)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const filters = parsed.data ?? {}
      const result = await evidenceService.getEvidence(filters)

      res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async getEvidenceById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = evidenceIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const evidence = await evidenceService.getEvidenceById(parsed.data.id)

      if (!evidence) {
        next(new AppError('Evidence not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: evidence._id,
          complaintId: evidence.complaint,
          uploadedBy: evidence.uploadedBy,
          originalName: evidence.originalName,
          fileSize: evidence.fileSize,
          mimeType: evidence.mimeType,
          cloudinaryPublicId: evidence.cloudinaryPublicId,
          secureUrl: evidence.secureUrl,
          width: evidence.width,
          height: evidence.height,
          location: evidence.location,
          locationSource: evidence.locationSource,
          locationAccuracy: evidence.locationAccuracy,
          locationAddress: evidence.locationAddress,
          locationCapturedAt: evidence.locationCapturedAt,
          privacyScreeningStatus: evidence.privacyScreeningStatus,
          privacyScreeningNotes: evidence.privacyScreeningNotes,
          createdAt: (evidence as any).createdAt,
          updatedAt: (evidence as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getEvidenceByComplaint(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = evidenceIdParamSchema.safeParse({
        id: req.params.complaintId,
      })
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const evidence = await evidenceService.getEvidenceByComplaint(
        parsed.data.id,
      )

      res.status(200).json({
        success: true,
        data: evidence.map((e) => ({
          id: e._id,
          complaintId: e.complaint,
          uploadedBy: e.uploadedBy,
          originalName: e.originalName,
          fileSize: e.fileSize,
          mimeType: e.mimeType,
          cloudinaryPublicId: e.cloudinaryPublicId,
          secureUrl: e.secureUrl,
          width: e.width,
          height: e.height,
          location: e.location,
          locationSource: e.locationSource,
          locationAccuracy: e.locationAccuracy,
          locationAddress: e.locationAddress,
          locationCapturedAt: e.locationCapturedAt,
          privacyScreeningStatus: e.privacyScreeningStatus,
          privacyScreeningNotes: e.privacyScreeningNotes,
          createdAt: (e as any).createdAt,
          updatedAt: (e as any).updatedAt,
        })),
      })
    } catch (error) {
      next(error)
    }
  }

  async runPrivacyScreening(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = evidenceIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = privacyScreeningSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const evidence = await evidenceService.runPrivacyScreening(
        parsed.data.id,
        bodyParsed.data,
      )

      if (!evidence) {
        next(new AppError('Evidence not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: evidence._id,
          privacyScreeningStatus: evidence.privacyScreeningStatus,
          privacyScreeningNotes: evidence.privacyScreeningNotes,
          updatedAt: (evidence as any).updatedAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteEvidence(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = evidenceIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const deleted = await evidenceService.deleteEvidence(parsed.data.id)

      if (!deleted) {
        next(new AppError('Evidence not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        message: 'Evidence deleted',
      })
    } catch (error) {
      next(error)
    }
  }
}

export const evidenceController = new EvidenceController()
