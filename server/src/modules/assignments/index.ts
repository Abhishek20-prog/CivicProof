export { assignmentController } from './assignments.controller'
export { assignmentService } from './assignments.service'
export type {
  Assignment,
  AssignmentStatus,
  AssignmentFilters,
  PaginatedAssignments,
} from './assignments.types'
import assignmentsRouter from './assignments.routes'
export default assignmentsRouter
