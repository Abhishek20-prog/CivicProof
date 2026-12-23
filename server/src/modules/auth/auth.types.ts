import { Request } from 'express'
import { IUserDocument } from '../users/user.model'

export interface AuthenticatedRequest extends Request {
  user?: IUserDocument
}

export interface FirebaseDecodedUser {
  uid: string
  email: string | null
  displayName: string | null
  phoneNumber: string | null
  photoURL: string | null
}
