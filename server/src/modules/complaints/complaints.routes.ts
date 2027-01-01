import { Router } from 'express'
import { complaintController } from './complaints.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// Public read routes (authenticated users see scoped complaints)
router.get('/', verifyFirebaseToken, complaintController.getComplaints)
router.get('/:id', verifyFirebaseToken, complaintController.getComplaintById)

// Citizen submit complaint (authenticated)
router.post(
  '/',
  verifyFirebaseToken,
  complaintController.createComplaint,
)

// Admin-only update/delete
router.put(
  '/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  complaintController.updateComplaint,
)
router.delete(
  '/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  complaintController.deleteComplaint,
)

// Mark as duplicate
router.post(
  '/:id/duplicate',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  complaintController.markAsDuplicate,
)

export default router
