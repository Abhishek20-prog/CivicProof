export { workOrderController } from './work-orders.controller'
export { workOrderService } from './work-orders.service'
export type {
  WorkOrder,
  WorkOrderStatus,
  WorkOrderFilters,
  PaginatedWorkOrders,
} from './work-orders.types'
import workOrdersRouter from './work-orders.routes'
export default workOrdersRouter
