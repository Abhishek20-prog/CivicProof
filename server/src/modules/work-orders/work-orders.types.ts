export type WorkOrderStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'OVERDUE'

export interface WorkOrder {
  _id?: string
  complaintId: string
  assignmentId?: string | null
  assignedTo: string
  assignedBy: string
  departmentId?: string | null
  title: string
  description?: string | null
  status: WorkOrderStatus
  deadline: Date
  completedAt?: Date | null
  notes?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export interface WorkOrderFilters {
  status?: WorkOrderStatus
  assignedTo?: string
  assignedBy?: string
  complaintId?: string
  assignmentId?: string
  departmentId?: string
  page?: number
  limit?: number
}

export interface PaginatedWorkOrders {
  workOrders: WorkOrder[]
  total: number
  page: number
  limit: number
  totalPages: number
}
