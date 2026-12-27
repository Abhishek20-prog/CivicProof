import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from './auth.types'
import { authService } from './auth.service'
import { loginSchema, registerSchema } from './auth.validation'
import { AppError } from '../../middleware/error.middleware'

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = registerSchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const { idToken, profile } = parsed.data
      const user = await authService.register(idToken, profile)

      res.status(201).json({
        success: true,
        data: {
          id: user._id,
          firebaseUid: user.firebaseUid,
          email: user.email,
          role: user.role,
          accountStatus: user.accountStatus,
          verificationStatus: user.verificationStatus ?? 'NONE',
          requestedRole: user.requestedRole ?? null,
          profile: user.profile,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = loginSchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const { idToken } = parsed.data
      const user = await authService.login(idToken)

      res.status(200).json({
        success: true,
        data: {
          id: user._id,
          firebaseUid: user.firebaseUid,
          email: user.email,
          role: user.role,
          accountStatus: user.accountStatus,
          verificationStatus: user.verificationStatus ?? 'NONE',
          requestedRole: user.requestedRole ?? null,
          profile: user.profile,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async me(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Unauthorized', 401)
      }

      res.status(200).json({
        success: true,
        data: {
          id: req.user._id,
          firebaseUid: req.user.firebaseUid,
          email: req.user.email,
          role: req.user.role,
          accountStatus: req.user.accountStatus,
          verificationStatus: req.user.verificationStatus ?? 'NONE',
          requestedRole: req.user.requestedRole ?? null,
          profile: req.user.profile,
        },
      })
    } catch (error) {
      next(error)
    }
  }
}

export const authController = new AuthController()
