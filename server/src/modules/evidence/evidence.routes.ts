import { Router } from 'express'
import { evidenceController } from './evidence.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// Public read routes
router.get('/', evidenceController.getEvidence)
router.get('/:id', evidenceController.getEvidenceById)
router.get('/complaint/:complaintId', evidenceController.getEvidenceByComplaint)

// Signed Cloudinary upload parameters (authenticated)
router.post(
  '/upload-signature',
  verifyFirebaseToken,
  evidenceController.getUploadSignature,
)

// Citizen upload evidence (authenticated)
router.post(
  '/',
  verifyFirebaseToken,
  evidenceController.uploadEvidence,
)

// Privacy screening (AUTHORITY / HIGHER_AUTHORITY)
router.put(
  '/:id/privacy-screening',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  evidenceController.runPrivacyScreening,
)

// Delete evidence (owner or AUTHORITY / HIGHER_AUTHORITY)
router.delete(
  '/:id',
  verifyFirebaseToken,
  evidenceController.deleteEvidence,
)

export default router
