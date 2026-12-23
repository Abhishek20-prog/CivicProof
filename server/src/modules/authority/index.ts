export { authorityController } from './authority.controller'
export { authorityService } from './authority.service'
export type {
  Authority,
  AuthorityFilters,
  PaginatedAuthorities,
} from './authority.types'
import authorityRouter from './authority.routes'
export default authorityRouter
