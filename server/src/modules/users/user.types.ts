export type UserRole =
  | 'CITIZEN'
  | 'FIELD_WORKER'
  | 'SUPERVISOR'
  | 'AUTHORITY'
  | 'HIGHER_AUTHORITY'
  | 'PUBLIC_VISITOR'

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING'

export interface UserProfile {
  displayName?: string | null
  phoneNumber?: string | null
  photoURL?: string | null
}

export interface IUser {
  firebaseUid: string
  email: string
  role: UserRole
  accountStatus: AccountStatus
  profile: UserProfile
  departmentId?: string | null // Links user to a specific department for scoping
  createdAt: Date
  updatedAt: Date
}


export const CITIZEN_ROLE: UserRole = 'CITIZEN'
export const ALL_ROLES: UserRole[] = [
  'CITIZEN',
  'FIELD_WORKER',
  'SUPERVISOR',
  'AUTHORITY',
  'HIGHER_AUTHORITY',
  'PUBLIC_VISITOR',
]

export const SELF_REGISTRATION_ALLOWED_ROLES: UserRole[] = ['CITIZEN']
