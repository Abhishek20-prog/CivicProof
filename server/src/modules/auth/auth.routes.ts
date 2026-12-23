import { Router } from 'express'
import { authController } from './auth.controller'
import { verifyFirebaseToken } from './middleware/verify-token.middleware'

const router = Router()

router.post('/register', authController.register)
router.post('/login', authController.login)
router.get('/me', verifyFirebaseToken, authController.me)

export default router
