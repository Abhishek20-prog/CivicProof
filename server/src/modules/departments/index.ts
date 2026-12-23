export { departmentController } from './departments.controller'
export { departmentService } from './departments.service'
export type {
  Department,
  DepartmentCategory,
  DepartmentFilters,
  PaginatedDepartments,
} from './departments.types'
import departmentsRouter from './departments.routes'
export default departmentsRouter
