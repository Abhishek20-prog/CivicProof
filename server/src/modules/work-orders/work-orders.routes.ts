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

// Admin-only write routes (HIGHER_AUTHORITY manages work orders)
router.post(
  '/',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  workOrderController.createWorkOrder,
)
router.put(
  '/:id',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  workOrderController.updateWorkOrder,
)
router.delete(
  '/:id',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  workOrderController.deleteWorkOrder,
)

export default router
