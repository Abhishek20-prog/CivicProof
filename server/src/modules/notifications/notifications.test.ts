import { describe, it, expect, vi, beforeEach } from 'vitest'
import { notificationService } from './notifications.service'
import { Notification } from './notifications.model'
import { User } from '../users/user.model'
import { Types } from 'mongoose'

const findOneMock = vi.hoisted(() => vi.fn())
const createMock = vi.hoisted(() => vi.fn())
const findMock = vi.hoisted(() => vi.fn())
const countDocumentsMock = vi.hoisted(() => vi.fn())
const findOneAndUpdateMock = vi.hoisted(() => vi.fn())
const findOneAndDeleteMock = vi.hoisted(() => vi.fn())

vi.mock('./notifications.model', () => ({
  Notification: {
    create: createMock,
    findOne: findOneMock,
    find: findMock,
    countDocuments: countDocumentsMock,
    findOneAndUpdate: findOneAndUpdateMock,
    findOneAndDelete: findOneAndDeleteMock,
  },
}))

vi.mock('../users/user.model', () => ({
  User: {
    findById: vi.fn(),
  },
}))

describe('NotificationService', () => {
  const mockUserId = new Types.ObjectId().toString()

  beforeEach(() => {
    vi.clearAllMocks()
    User.findById = vi.fn().mockResolvedValue({ _id: mockUserId })
  })

  it('createNotification should create and return a notification', async () => {
    const mockNotification = { _id: new Types.ObjectId(), title: 'Test', dedupKey: 'test-key' }
    createMock.mockResolvedValue(mockNotification)

    const result = await notificationService.createNotification(mockUserId, 'COMPLAINT_CREATED', 'Test', 'Body', 'IN_APP', { dedupKey: 'test-key' })

    expect(createMock).toHaveBeenCalled()
    expect(result).toEqual(mockNotification)
  })

  it('createNotification should be idempotent for duplicate dedupKey', async () => {
    createMock.mockRejectedValue({ code: 11000 })
    const mockExisting = { _id: new Types.ObjectId(), dedupKey: 'test-key' }
    findOneMock.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockExisting),
    })

    const result = await notificationService.createNotification(mockUserId, 'COMPLAINT_CREATED', 'Test', 'Body', 'IN_APP', { dedupKey: 'test-key' })

    expect(findOneMock).toHaveBeenCalledWith({ dedupKey: 'test-key' })
    expect(result).toEqual(mockExisting)
  })
})
