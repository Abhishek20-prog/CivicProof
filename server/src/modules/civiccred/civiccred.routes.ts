import { Router } from 'express'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'
import { civicCredController } from './civiccred.controller'

const router = Router()

// Current user's CivicCred summary (also used by the dashboard).
router.get('/me', verifyFirebaseToken, civicCredController.getSummary)

// My contribution history (ledger).
router.get('/me/transactions', verifyFirebaseToken, civicCredController.getHistory)

// Public summary for any user (used on profiles/leaderboards).
router.get('/users/:userId', verifyFirebaseToken, civicCredController.getPublicSummary)

// Leaderboards: monthly (period defaults to current month), lifetime, locality.
router.get('/leaderboard', verifyFirebaseToken, civicCredController.getLeaderboard)

// Static catalog endpoints (used by badge gallery + level progress).
router.get('/levels', verifyFirebaseToken, civicCredController.getLevels)
router.get('/badges', verifyFirebaseToken, civicCredController.getBadges)

// AUTHORITY / HIGHER_AUTHORITY only: adjust points with an audited reason.
router.post(
  '/admin/adjust',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  civicCredController.adminAdjust,
)

// AUTHORITY / HIGHER_AUTHORITY only: force-recompute a user's summary from
// the ledger (recovery after manual data fixes).
router.post(
  '/admin/recompute/:userId',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  civicCredController.recompute,
)

export default router