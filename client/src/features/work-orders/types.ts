export type WorkOrderStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'OVERDUE'

export interface WorkOrder {
  id: string
  complaintId: string
  assignmentId?: string | null
  assignedTo: string
  assignedBy: string
  departmentId?: string | null
  title: string
  description?: string | null
  status: WorkOrderStatus
  deadline: string
  completedAt?: string | null
  notes?: string | null
  createdAt?: string
  updatedAt?: string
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

export interface CreateWorkOrderInput {
  complaintId: string
  assignmentId?: string
  assignedTo: string
  departmentId?: string
  title: string
  description?: string
  status?: WorkOrderStatus
  deadline: string
  notes?: string
}

export interface UpdateWorkOrderInput {
  assignmentId?: string
  assignedTo?: string
  departmentId?: string
  title?: string
  description?: string
  status?: WorkOrderStatus
  deadline?: string
  notes?: string
}
