import { Router } from 'express'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'
import { rieController } from './rie.controller'

const router = Router()

// Compute integrity score (public computation, no persistence)
// Any authenticated user can request a score computation for a complaint.
router.post(
  '/compute',
  verifyFirebaseToken,
  rieController.computeScore,
)

// Compute and persist the integrity record for a complaint.
// Requires AUTHORITY or HIGHER_AUTHORITY (resolution integrity is an
// authority-level determination).
router.post(
  '/complaints/:complaintId/compute',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  rieController.computeAndPersist,
)

// Verify (authoritatively sign off) a complaint's resolution integrity.
router.post(
  '/complaints/:complaintId/verify',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  rieController.verify,
)

// Get the resolution integrity record for a complaint (authenticated).
router.get(
  '/complaints/:complaintId',
  verifyFirebaseToken,
  rieController.getByComplaintId,
)

// List resolution integrity records (authority roles).
router.get(
  '/',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  rieController.list,
)

export default router
