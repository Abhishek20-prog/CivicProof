import { Router } from 'express'
import {
  requireRole,
  verifyFirebaseToken,
} from '../auth/middleware/verify-token.middleware'
import { verificationController } from './verification.controller'

const router = Router()

// Applicant endpoints (authenticated)
router.post('/upload-signature', verifyFirebaseToken, verificationController.getUploadSignature)
router.get('/my-application', verifyFirebaseToken, verificationController.getMyApplication)
router.post('/draft', verifyFirebaseToken, verificationController.saveDraft)
router.post('/submit', verifyFirebaseToken, verificationController.submitApplication)

// Reviewer endpoints (strictly HIGHER_AUTHORITY)
router.get(
  '/applications',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  verificationController.listApplications,
)
router.get(
  '/applications/:id/document-url',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  verificationController.getSignedDocumentUrl,
)
router.put(
  '/applications/:id/review',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  verificationController.reviewApplication,
)

// Audit history (AUTHORITY / HIGHER_AUTHORITY)
router.get(
  '/audit-logs',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  verificationController.listAuditLogs,
)

export default router
// touch
