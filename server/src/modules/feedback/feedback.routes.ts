import { Router } from 'express'
import { feedbackController } from './feedback.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// Public read routes (authenticated)
router.get('/', verifyFirebaseToken, feedbackController.listFeedback)
router.get('/complaint/:complaintId', verifyFirebaseToken, feedbackController.getFeedbackByComplaint)
router.get('/:id', verifyFirebaseToken, feedbackController.getFeedbackById)

// Authenticated users may file feedback (citizen, worker, authority)
router.post(
  '/',
  verifyFirebaseToken,
  feedbackController.createFeedback,
)

// Filer/authority may update while open
router.put(
  '/:id',
  verifyFirebaseToken,
  feedbackController.updateFeedback,
)

// Review (resolve/reject) — authority roles only
router.post(
  '/:id/review',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  feedbackController.reviewFeedback,
)

export default router
