import { Router } from 'express'
import { workOrderController } from './work-orders.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// Public read routes
router.get('/', workOrderController.getWorkOrders)
router.get('/:id', workOrderController.getWorkOrderById)

// Operational routes (SUPERVISOR, AUTHORITY, HIGHER_AUTHORITY)
router.post(
  '/',
  verifyFirebaseToken,
  requireRole('SUPERVISOR', 'AUTHORITY', 'HIGHER_AUTHORITY'),
  workOrderController.createWorkOrder,
)
router.put(
  '/:id',
  verifyFirebaseToken,
  requireRole('FIELD_WORKER', 'SUPERVISOR', 'AUTHORITY', 'HIGHER_AUTHORITY'),
  workOrderController.updateWorkOrder,
)
router.delete(
  '/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  workOrderController.deleteWorkOrder,
)

export default router
