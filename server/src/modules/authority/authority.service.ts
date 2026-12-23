import { Types } from 'mongoose'
import { Authority as AuthorityModel, IAuthority } from './authority.model'
import { User } from '../users/user.model'
import { Department } from '../departments/departments.model'
import {
  CreateAuthorityInput,
  UpdateAuthorityInput,
} from './authority.validation'
import {
  Authority,
  AuthorityFilters,
  PaginatedAuthorities,
} from './authority.types'
import { AppError } from '../../middleware/error.middleware'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

export class AuthorityService {
  async createAuthority(
    data: CreateAuthorityInput,
  ): Promise<IAuthority> {
    // Validate user exists
    const user = await User.findById(data.userId)
    if (!user) {
      throw new AppError('User not found', 404)
    }

    // Validate user has a privileged role
    if (
      user.role !== 'AUTHORITY' &&
      user.role !== 'HIGHER_AUTHORITY'
    ) {
      throw new AppError(
        'User must have AUTHORITY or HIGHER_AUTHORITY role',
        400,
      )
    }

    // Check if an authority assignment already exists for this user
    const existing = await AuthorityModel.findOne({ user: data.userId })
    if (existing) {
      throw new AppError(
        'Authority assignment already exists for this user',
        409,
      )
    }

    // Validate all departments exist
    const departmentIds = data.departmentIds.map((id) =>
      new Types.ObjectId(id),
    )
    const departments = await Department.find({
      _id: { $in: departmentIds },
    })
    if (departments.length !== departmentIds.length) {
      throw new AppError('One or more departments not found', 404)
    }

    const authority = await AuthorityModel.create({
      user: new Types.ObjectId(data.userId),
      departments: departmentIds,
      isActive: data.isActive ?? true,
    })

    return authority as unknown as IAuthority
  }

  async getAuthorities(
    filters: AuthorityFilters,
  ): Promise<PaginatedAuthorities> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), 100)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = {}

    if (filters.isActive !== undefined) {
      query.isActive = filters.isActive
    }
    if (filters.userId) {
      query.user = new Types.ObjectId(filters.userId)
    }
    if (filters.department) {
      query.departments = new Types.ObjectId(filters.department)
    }

    const [authorities, total] = await Promise.all([
      AuthorityModel.find(query)
        .populate('user', 'email role profile')
        .populate('departments', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuthorityModel.countDocuments(query),
    ])

    return {
      authorities: authorities as unknown as Authority[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getAuthorityById(id: string): Promise<IAuthority | null> {
    const authority = await AuthorityModel.findById(id)
      .populate('user', 'email role profile')
      .populate('departments', 'name code')
      .lean()
    return (authority ?? null) as IAuthority | null
  }

  async getAuthoritiesByDepartment(
    departmentId: string,
  ): Promise<IAuthority[]> {
    const authorities = await AuthorityModel.find({
      departments: new Types.ObjectId(departmentId),
      isActive: true,
    })
      .populate('user', 'email role profile')
      .lean()
    return authorities as unknown as IAuthority[]
  }

  async updateAuthority(
    id: string,
    data: UpdateAuthorityInput,
  ): Promise<IAuthority | null> {
    const updateData: Record<string, unknown> = { ...data }

    if (data.departmentIds) {
      const departmentIds = data.departmentIds.map((id) =>
        new Types.ObjectId(id),
      )
      const departments = await Department.find({
        _id: { $in: departmentIds },
      })
      if (departments.length !== departmentIds.length) {
        throw new AppError('One or more departments not found', 404)
      }
      updateData.departments = departmentIds
    }

    const authority = await AuthorityModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true },
    ).lean()

    return (authority ?? null) as IAuthority | null
  }

  async deleteAuthority(id: string): Promise<boolean> {
    const result = await AuthorityModel.findByIdAndDelete(id)
    return !!result
  }
}

export const authorityService = new AuthorityService()
