import { Router } from 'express'
import { authorityController } from './authority.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// Public read routes
router.get('/', authorityController.getAuthorities)
router.get('/:id', authorityController.getAuthorityById)

// Admin-only write routes (HIGHER_AUTHORITY manages authority assignments)
router.post(
  '/',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  authorityController.createAuthority,
)
router.put(
  '/:id',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  authorityController.updateAuthority,
)
router.delete(
  '/:id',
  verifyFirebaseToken,
  requireRole('HIGHER_AUTHORITY'),
  authorityController.deleteAuthority,
)

export default router
