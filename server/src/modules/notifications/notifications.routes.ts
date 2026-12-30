import { Router } from 'express'
import { notificationController } from './notifications.controller'
import {
  verifyFirebaseToken,
  requireRole,
} from '../auth/middleware/verify-token.middleware'

const router = Router()

// All notification routes are authenticated
router.use(verifyFirebaseToken)

// GET /api/notifications — list my notifications
router.get('/', notificationController.getNotifications)

// POST /api/notifications/mark-all-read
router.post('/mark-all-read', notificationController.markAllRead)

// POST /api/notifications/:id/read
router.post('/:id/read', notificationController.markRead)

// DELETE /api/notifications/:id
router.delete('/:id', notificationController.deleteNotification)

export default router