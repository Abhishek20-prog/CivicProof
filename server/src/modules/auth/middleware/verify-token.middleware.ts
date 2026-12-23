import { Response, NextFunction } from 'express'
import { admin } from '../../../config/firebase'
import { User } from '../../users/user.model'
import { AppError } from '../../../middleware/error.middleware'
import { AuthenticatedRequest, FirebaseDecodedUser } from '../auth.types'

export const verifyFirebaseToken = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith('Bearer ')) {
      next(new AppError('Missing or invalid authorization header', 401))
      return
    }

    const idToken = authHeader.split(' ')[1]

    let decodedToken: FirebaseDecodedUser
    try {
      const verified = await admin.auth().verifyIdToken(idToken)
      decodedToken = {
        uid: verified.uid,
        email: verified.email ?? null,
        displayName: verified.name ?? null,
        phoneNumber: verified.phone_number ?? null,
        photoURL: verified.picture ?? null,
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Firebase token verification error:', error)
      next(new AppError('Invalid or expired Firebase ID token', 401))
      return
    }

    const user = await User.findOne({ firebaseUid: decodedToken.uid })
    if (!user) {
      next(new AppError('User not found. Please register first.', 401))
      return
    }

    if (user.accountStatus !== 'ACTIVE') {
      next(new AppError('Account is not active', 403))
      return
    }

    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}

export const optionalAuth = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith('Bearer ')) {
      next()
      return
    }

    const idToken = authHeader.split(' ')[1]

    try {
      const verified = await admin.auth().verifyIdToken(idToken)
      const user = await User.findOne({ firebaseUid: verified.uid })
      if (user && user.accountStatus === 'ACTIVE') {
        req.user = user
      }
    } catch {
      // Optional auth: ignore errors, proceed without user
    }

    next()
  } catch {
    next()
  }
}

export const requireRole = (...roles: string[]) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Unauthorized', 401))
      return
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError('Forbidden: insufficient role', 403))
      return
    }

    next()
  }
}
