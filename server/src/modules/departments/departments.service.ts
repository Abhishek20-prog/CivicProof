import { Types } from 'mongoose'
import {
  Department as DepartmentModel,
  DepartmentCategory,
  IDepartment,
  IDepartmentCategory,
} from './departments.model'
import {
  CreateDepartmentInput,
  UpdateDepartmentInput,
  CreateCategoryInput,
  UpdateCategoryInput,
} from './departments.validation'
import {
  DepartmentFilters,
  PaginatedDepartments,
  Department as DepartmentType,
} from './departments.types'
import { AppError } from '../../middleware/error.middleware'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

export class DepartmentService {
  async createDepartment(data: CreateDepartmentInput): Promise<IDepartment> {
    const existing = await DepartmentModel.findOne({
      code: data.code.toUpperCase(),
    })
    if (existing) {
      throw new AppError('Department with this code already exists', 409)
    }

    const department = await DepartmentModel.create({
      name: data.name.trim(),
      code: data.code.toUpperCase(),
      description: data.description ?? null,
      category: data.category,
      isActive: data.isActive ?? true,
    })

    return department as unknown as IDepartment
  }

  async getDepartments(
    filters: DepartmentFilters,
  ): Promise<PaginatedDepartments> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}

    if (filters.isActive !== undefined) {
      query.isActive = filters.isActive
    }
    if (filters.category) {
      query.category = filters.category
    }
    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { code: { $regex: filters.search, $options: 'i' } },
      ]
    }

    const [departments, total] = await Promise.all([
      DepartmentModel.find(query)
        .populate('category')
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      DepartmentModel.countDocuments(query),
    ])

    const normalizedDepartments = departments.map((d) => ({
      ...d,
      id: String(d._id),
    }))

    return {
      departments: normalizedDepartments as unknown as DepartmentType[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getDepartmentById(id: string): Promise<IDepartment | null> {
    const department = await DepartmentModel.findById(id)
      .populate('category')
      .lean()
    return (department ?? null) as IDepartment | null
  }

  async updateDepartment(
    id: string,
    data: UpdateDepartmentInput,
  ): Promise<IDepartment | null> {
    const updateData: Record<string, unknown> = { ...data }

    if (data.code) {
      updateData.code = data.code.toUpperCase()
      const existing = await DepartmentModel.findOne({
        code: data.code.toUpperCase(),
        _id: { $ne: new Types.ObjectId(id) },
      })
      if (existing) {
        throw new AppError('Department with this code already exists', 409)
      }
    }

    const department = await DepartmentModel.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).lean()

    return (department ?? null) as IDepartment | null
  }

  async deleteDepartment(id: string): Promise<boolean> {
    const result = await DepartmentModel.findByIdAndDelete(id)
    return !!result
  }

  async createCategory(data: CreateCategoryInput): Promise<IDepartmentCategory> {
    const existing = await DepartmentCategory.findOne({
      slug: data.slug.toLowerCase(),
    })
    if (existing) {
      throw new AppError('Category with this slug already exists', 409)
    }

    const category = await DepartmentCategory.create({
      name: data.name.trim(),
      slug: data.slug.toLowerCase(),
      description: data.description ?? null,
      isActive: data.isActive ?? true,
    })

    return category as unknown as IDepartmentCategory
  }

  async getCategories(): Promise<IDepartmentCategory[]> {
    const categories = await DepartmentCategory.find({ isActive: true })
      .sort({ name: 1 })
      .lean()
    return categories as unknown as IDepartmentCategory[]
  }

  async getCategoryById(id: string): Promise<IDepartmentCategory | null> {
    const category = await DepartmentCategory.findById(id).lean()
    return (category ?? null) as IDepartmentCategory | null
  }

  async updateCategory(
    id: string,
    data: UpdateCategoryInput,
  ): Promise<IDepartmentCategory | null> {
    const updateData: Record<string, unknown> = { ...data }

    if (data.slug) {
      updateData.slug = data.slug.toLowerCase()
      const existing = await DepartmentCategory.findOne({
        slug: data.slug.toLowerCase(),
        _id: { $ne: new Types.ObjectId(id) },
      })
      if (existing) {
        throw new AppError('Category with this slug already exists', 409)
      }
    }

    return (await DepartmentCategory.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).lean()) as IDepartmentCategory | null
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await DepartmentCategory.findByIdAndDelete(id)
    return !!result
  }
}

export const departmentService = new DepartmentService()
