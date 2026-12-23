export interface DepartmentCategory {
  _id?: string
  name: string
  slug: string
  description?: string | null
  isActive: boolean
  createdAt?: Date
  updatedAt?: Date
}

export interface Department {
  _id?: string
  name: string
  code: string
  description?: string | null
  category?: string | DepartmentCategory
  isActive: boolean
  createdAt?: Date
  updatedAt?: Date
}

export interface DepartmentFilters {
  isActive?: boolean
  category?: string
  search?: string
  page?: number
  limit?: number
}

export interface PaginatedDepartments {
  departments: Department[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type DepartmentRoleAccess = 'PUBLIC' | 'AUTHENTICATED' | 'ADMIN_ONLY'
