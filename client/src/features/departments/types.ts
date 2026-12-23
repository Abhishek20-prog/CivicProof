export interface Department {
  id: string
  name: string
  code: string
  description?: string | null
  category?: string
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface DepartmentCategory {
  id: string
  name: string
  slug: string
  description?: string | null
  isActive: boolean
  createdAt?: string
  updatedAt?: string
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

export interface CreateDepartmentInput {
  name: string
  code: string
  description?: string
  category?: string
  isActive?: boolean
}

export interface UpdateDepartmentInput {
  name?: string
  code?: string
  description?: string
  category?: string
  isActive?: boolean
}

export interface CreateCategoryInput {
  name: string
  slug: string
  description?: string
  isActive?: boolean
}

export interface UpdateCategoryInput {
  name?: string
  slug?: string
  description?: string
  isActive?: boolean
}
