import { Router } from 'express'
import { verifyFirebaseToken, requireRole } from '../auth/middleware/verify-token.middleware'
import { escalationController } from './escalations.controller'

const router = Router()

router.get('/', verifyFirebaseToken, escalationController.listEscalations)
router.get('/complaint/:complaintId', verifyFirebaseToken, escalationController.getEscalationsByComplaint)
router.get('/:id', verifyFirebaseToken, escalationController.getEscalationById)

router.post('/', verifyFirebaseToken, escalationController.createEscalation)

router.put(
  '/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  escalationController.updateEscalation,
)

export default router
