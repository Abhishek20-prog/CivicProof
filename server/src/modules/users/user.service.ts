import { User, IUserDocument } from './user.model'

export class UserService {
  async findByFirebaseUid(firebaseUid: string): Promise<IUserDocument | null> {
    return User.findOne({ firebaseUid })
  }

  async findById(id: string): Promise<IUserDocument | null> {
    return User.findById(id)
  }

  async updateRole(
    id: string,
    role: string,
  ): Promise<IUserDocument | null> {
    return User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true },
    )
  }

  async updateAccountStatus(
    id: string,
    accountStatus: string,
  ): Promise<IUserDocument | null> {
    return User.findByIdAndUpdate(
      id,
      { accountStatus },
      { new: true, runValidators: true },
    )
  }
}

export const userService = new UserService()
