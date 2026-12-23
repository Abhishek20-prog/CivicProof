import { Router } from 'express'
import { departmentController } from './departments.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// Public read routes (static /categories routes before /:id)
router.get('/', departmentController.getDepartments)
router.get('/categories', departmentController.getCategories)
router.get('/categories/:id', departmentController.getCategoryById)
router.get('/:id', departmentController.getDepartmentById)

// Admin-only write routes
router.post(
  '/',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  departmentController.createDepartment,
)
router.put(
  '/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  departmentController.updateDepartment,
)
router.delete(
  '/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  departmentController.deleteDepartment,
)
router.post(
  '/categories',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  departmentController.createCategory,
)
router.put(
  '/categories/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  departmentController.updateCategory,
)
router.delete(
  '/categories/:id',
  verifyFirebaseToken,
  requireRole('AUTHORITY', 'HIGHER_AUTHORITY'),
  departmentController.deleteCategory,
)

export default router
