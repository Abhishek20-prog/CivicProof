export { userController } from './user.controller'
export { userService } from './user.service'
export type { IUser, UserRole, AccountStatus, UserProfile } from './user.types'
export { CITIZEN_ROLE, ALL_ROLES, SELF_REGISTRATION_ALLOWED_ROLES } from './user.types'
import usersRouter from './user.routes'
export default usersRouter
