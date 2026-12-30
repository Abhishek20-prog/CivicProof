export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'SMS'

export type NotificationType =
  | 'COMPLAINT_CREATED'
  | 'COMPLAINT_STATUS_UPDATED'
  | 'REMINDER_10H'
  | 'REMINDER_16H'
  | 'REMINDER_21H'
  | 'REMINDER_24H'
  | 'REMINDER_29H'
  | 'WORK_ORDER_OVERDUE'

export const REMINDER_MILESTONES: NotificationType[] = [
  'REMINDER_10H',
  'REMINDER_16H',
  'REMINDER_21H',
  'REMINDER_24H',
  'REMINDER_29H',
]

export interface Notification {
  _id?: string
  recipient: string
  type: NotificationType
  title: string
  body: string
  channel: NotificationChannel
  read: boolean
  dedupKey: string
  complaint?: string | null
  workOrder?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface NotificationFilters {
  recipient?: string
  read?: boolean
  page?: number
  limit?: number
}

export interface PaginatedNotifications {
  notifications: Notification[]
  total: number
  page: number
  limit: number
  totalPages: number
  unreadCount: number
}