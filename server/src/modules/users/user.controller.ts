import { Request, Response, NextFunction } from 'express'
import { User, IUserDocument } from './user.model'
import { AppError } from '../../middleware/error.middleware'

export class UserController {
  async getPublicProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params

      const user = await User.findById(id).select(
        '_id role accountStatus profile createdAt',
      )

      if (!user) {
        throw new AppError('User not found', 404)
      }

      // Filter out sensitive fields — public profile only
      res.status(200).json({
        success: true,
        data: {
          id: user._id,
          role: user.role,
          accountStatus: user.accountStatus,
          profile: {
            displayName: user.profile.displayName,
            photoURL: user.profile.photoURL,
          },
          createdAt: user.createdAt,
        },
      })
    } catch (error) {
      next(error)
    }
  }
}

export const userController = new UserController()
