import { Router } from 'express'
import { assignmentController } from './assignments.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// Operational routes (SUPERVISOR, AUTHORITY, HIGHER_AUTHORITY)
router.get('/', verifyFirebaseToken, assignmentController.getAssignments)
router.get('/:id', verifyFirebaseToken, assignmentController.getAssignmentById)

router.post(
  '/',
  verifyFirebaseToken,
  requireRole('SUPERVISOR', 'AUTHORITY', 'HIGHER_AUTHORITY'),
  assignmentController.createAssignment,
)
router.put(
  '/:id',
  verifyFirebaseToken,
  requireRole('FIELD_WORKER', 'SUPERVISOR', 'AUTHORITY', 'HIGHER_AUTHORITY'),
  assignmentController.updateAssignment,
)
router.delete(
  '/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  assignmentController.deleteAssignment,
)

export default router
