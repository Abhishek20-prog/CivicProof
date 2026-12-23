import { Request, Response, NextFunction } from 'express'
import { departmentService } from './departments.service'
import {
  createDepartmentSchema,
  updateDepartmentSchema,
  departmentIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
  categoryIdParamSchema,
} from './departments.validation'
import { AppError } from '../../middleware/error.middleware'

export class DepartmentController {
  async createDepartment(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = createDepartmentSchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const department = await departmentService.createDepartment(parsed.data)

      res.status(201).json({
        success: true,
        data: {
          id: department._id,
          name: department.name,
          code: department.code,
          description: department.description,
          category: department.category,
          isActive: department.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getDepartments(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const filters = {
        isActive: req.query.isActive
          ? req.query.isActive === 'true'
          : undefined,
        category: req.query.category as string | undefined,
        search: req.query.search as string | undefined,
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
      }

      const result = await departmentService.getDepartments(filters)

      res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async getDepartmentById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = departmentIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const department = await departmentService.getDepartmentById(parsed.data.id)

      if (!department) {
        next(new AppError('Department not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: department._id,
          name: department.name,
          code: department.code,
          description: department.description,
          category: department.category,
          isActive: department.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateDepartment(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = departmentIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = updateDepartmentSchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const department = await departmentService.updateDepartment(
        parsed.data.id,
        bodyParsed.data,
      )

      if (!department) {
        next(new AppError('Department not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: department._id,
          name: department.name,
          code: department.code,
          description: department.description,
          category: department.category,
          isActive: department.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteDepartment(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = departmentIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const deleted = await departmentService.deleteDepartment(parsed.data.id)

      if (!deleted) {
        next(new AppError('Department not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        message: 'Department deleted',
      })
    } catch (error) {
      next(error)
    }
  }

  async createCategory(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = createCategorySchema.safeParse(req.body)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const category = await departmentService.createCategory(parsed.data)

      res.status(201).json({
        success: true,
        data: {
          id: category._id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          isActive: category.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getCategories(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const categories = await departmentService.getCategories()

      res.status(200).json({
        success: true,
        data: categories.map((c) => ({
          id: c._id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          isActive: c.isActive,
        })),
      })
    } catch (error) {
      next(error)
    }
  }

  async getCategoryById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = categoryIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const category = await departmentService.getCategoryById(parsed.data.id)

      if (!category) {
        next(new AppError('Category not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: category._id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          isActive: category.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async updateCategory(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = categoryIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const bodyParsed = updateCategorySchema.safeParse(req.body)
      if (!bodyParsed.success) {
        const errors = bodyParsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const category = await departmentService.updateCategory(
        parsed.data.id,
        bodyParsed.data,
      )

      if (!category) {
        next(new AppError('Category not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        data: {
          id: category._id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          isActive: category.isActive,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async deleteCategory(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const parsed = categoryIdParamSchema.safeParse(req.params)
      if (!parsed.success) {
        const errors = parsed.error.errors.map((e) => e.message).join(', ')
        next(new AppError(errors, 400))
        return
      }

      const deleted = await departmentService.deleteCategory(parsed.data.id)

      if (!deleted) {
        next(new AppError('Category not found', 404))
        return
      }

      res.status(200).json({
        success: true,
        message: 'Category deleted',
      })
    } catch (error) {
      next(error)
    }
  }
}

export const departmentController = new DepartmentController()
