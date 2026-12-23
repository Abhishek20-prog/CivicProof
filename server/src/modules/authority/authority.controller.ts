import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { authorityService } from './authority.service'
import {
  createAuthoritySchema,
  updateAuthoritySchema,
  authorityIdParamSchema,
} from './authority.validation'
import { AppError } from '../../middleware/error.middleware'

export class AuthorityController {
  async createAuthority(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = createAuthoritySchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const authority = await authorityService.createAuthority(parsed.data)

      res.status(201).json({
        success: true,
        data: {
          id: authority._id,
          userId: authority.user,
          departments: authority.departments,
          isActive: authority.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getAuthorities(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const filters = {
        isActive: req.query.isActive
          ? req.query.isActive === 'true'
          : undefined,
        department: req.query.department as string | undefined,
        userId: req.query.userId as string | undefined,
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
      }

      const result = await authorityService.getAuthorities(filters)

      res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async getAuthorityById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = authorityIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const authority = await authorityService.getAuthorityById(
        parsed.data.id,
      )

      if (!authority) {
        next(new AppError('Authority assignment not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: authority._id,
          userId: authority.user,
          departments: authority.departments,
          isActive: authority.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateAuthority(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = authorityIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = updateAuthoritySchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const authority = await authorityService.updateAuthority(
        parsed.data.id,
        bodyParsed.data,
      )

      if (!authority) {
        next(new AppError('Authority assignment not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: authority._id,
          userId: authority.user,
          departments: authority.departments,
          isActive: authority.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteAuthority(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = authorityIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const deleted = await authorityService.deleteAuthority(parsed.data.id)

      if (!deleted) {
        next(new AppError('Authority assignment not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        message: 'Authority assignment deleted',
      })
    } catch (error) {
      next(error)
    }
  }
}

export const authorityController = new AuthorityController()
