export { authController } from './auth.controller'
export { authService } from './auth.service'
export { verifyFirebaseToken, optionalAuth, requireRole } from './middleware/verify-token.middleware'
export type { AuthenticatedRequest } from './auth.types'
import authRouter from './auth.routes'
export default authRouter
