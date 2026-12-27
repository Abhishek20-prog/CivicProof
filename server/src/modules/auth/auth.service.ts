import { User, IUserDocument } from '../users/user.model'
import { UserRole } from '../users/user.types'
import { FirebaseDecodedUser } from '../auth/auth.types'
import { admin } from '../../config/firebase'
import { AppError } from '../../middleware/error.middleware'

export class AuthService {
  async verifyFirebaseToken(idToken: string): Promise<FirebaseDecodedUser> {
    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken)

      return {
        uid: decodedToken.uid,
        email: decodedToken.email ?? null,
        displayName: decodedToken.name ?? null,
        phoneNumber: decodedToken.phone_number ?? null,
        photoURL: decodedToken.picture ?? null,
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Firebase token verification error:', error)
      throw new AppError('Invalid or expired Firebase ID token', 401)
    }
  }

  async register(
    idToken: string,
    profileInput?: { firstName?: string; lastName?: string; mobileNumber?: string },
  ): Promise<IUserDocument> {
    // Public self-registration ALWAYS creates a CITIZEN account.
    // Privileged roles (SUPERVISOR / AUTHORITY) require separate verification approval.
    const role: UserRole = 'CITIZEN'

    const firebaseUser = await this.verifyFirebaseToken(idToken)

    const existingUser = await User.findOne({ firebaseUid: firebaseUser.uid })
    if (existingUser) {
      throw new AppError('User already registered', 409)
    }

    const displayName =
      profileInput?.firstName && profileInput?.lastName
        ? `${profileInput.firstName.trim()} ${profileInput.lastName.trim()}`
        : firebaseUser.displayName ?? undefined

    const user = await User.create({
      firebaseUid: firebaseUser.uid,
      email: firebaseUser.email ?? '',
      role,
      accountStatus: 'ACTIVE',
      profile: {
        displayName,
        phoneNumber: profileInput?.mobileNumber ?? firebaseUser.phoneNumber ?? undefined,
        photoURL: firebaseUser.photoURL ?? undefined,
      },
    })

    return user
  }

  async login(idToken: string): Promise<IUserDocument> {
    const firebaseUser = await this.verifyFirebaseToken(idToken)

    const user = await User.findOne({ firebaseUid: firebaseUser.uid })
    if (!user) {
      throw new AppError('User not found. Please register first.', 404)
    }

    if (user.accountStatus !== 'ACTIVE') {
      throw new AppError('Account is not active', 403)
    }

    return user
  }

  async getCurrentUser(firebaseUid: string): Promise<IUserDocument> {
    const user = await User.findOne({ firebaseUid })
    if (!user) {
      throw new AppError('User not found', 404)
    }

    return user
  }
}

export const authService = new AuthService()
