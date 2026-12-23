export { complaintController } from './complaints.controller'
export { complaintService } from './complaints.service'
export type {
  Complaint,
  ComplaintStatus,
  ComplaintSeverity,
  ComplaintLocation,
  ComplaintFilters,
  PaginatedComplaints,
} from './complaints.types'
import complaintsRouter from './complaints.routes'
export default complaintsRouter
