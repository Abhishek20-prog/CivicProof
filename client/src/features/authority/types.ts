export interface Authority {
  id: string
  userId: string
  departments: string[]
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface AuthorityFilters {
  isActive?: boolean
  department?: string
  userId?: string
  page?: number
  limit?: number
}

export interface PaginatedAuthorities {
  authorities: Authority[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface CreateAuthorityInput {
  userId: string
  departmentIds: string[]
  isActive?: boolean
}

export interface UpdateAuthorityInput {
  departmentIds?: string[]
  isActive?: boolean
}
