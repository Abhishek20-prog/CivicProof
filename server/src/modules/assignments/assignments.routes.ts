import { Router } from 'express'
import { assignmentController } from './assignments.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// Public read routes
router.get('/', assignmentController.getAssignments)
router.get('/:id', assignmentController.getAssignmentById)

// Admin-only write routes (HIGHER_AUTHORITY manages assignments)
router.post(
  '/',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  assignmentController.createAssignment,
)
router.put(
  '/:id',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  assignmentController.updateAssignment,
)
router.delete(
  '/:id',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  assignmentController.deleteAssignment,
)

export default router
