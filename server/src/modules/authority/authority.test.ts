import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  createAuthoritySchema,
  updateAuthoritySchema,
  authorityIdParamSchema,
} from './authority.validation'

describe('Authority validation schemas', () => {
  describe('createAuthoritySchema', () => {
    it('accepts a valid authority payload', () => {
      const result = createAuthoritySchema.safeParse({
        userId: '64f1a2b3c4d5e6f7a8b9c0d1',
        departmentIds: ['64f1a2b3c4d5e6f7a8b9c0d2', '64f1a2b3c4d5e6f7a8b9c0d3'],
        isActive: true,
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.isActive).toBe(true)
      }
    })

    it('rejects missing userId', () => {
      const result = createAuthoritySchema.safeParse({
        departmentIds: ['64f1a2b3c4d5e6f7a8b9c0d2'],
      })
      expect(result.success).toBe(false)
    })

    it('rejects empty departmentIds', () => {
      const result = createAuthoritySchema.safeParse({
        userId: '64f1a2b3c4d5e6f7a8b9c0d1',
        departmentIds: [],
      })
      expect(result.success).toBe(false)
    })

    it('rejects empty department ID string', () => {
      const result = createAuthoritySchema.safeParse({
        userId: '64f1a2b3c4d5e6f7a8b9c0d1',
        departmentIds: [''],
      })
      expect(result.success).toBe(false)
    })
  })

  describe('updateAuthoritySchema', () => {
    it('accepts partial updates', () => {
      const result = updateAuthoritySchema.safeParse({ isActive: false })
      expect(result.success).toBe(true)
    })

    it('accepts absent departmentIds (no-op update)', () => {
      const result = updateAuthoritySchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })

  describe('authorityIdParamSchema', () => {
    it('accepts a valid id', () => {
      const result = authorityIdParamSchema.safeParse({
        id: '64f1a2b3c4d5e6f7a8b9c0d1',
      })
      expect(result.success).toBe(true)
    })

    it('rejects empty id', () => {
      const result = authorityIdParamSchema.safeParse({ id: '' })
      expect(result.success).toBe(false)
    })
  })
})

// --- Mocked service tests ---

const findOneMock = vi.hoisted(() => vi.fn())
const createMock = vi.hoisted(() => vi.fn())
const findMock = vi.hoisted(() => vi.fn())
const countDocumentsMock = vi.hoisted(() => vi.fn())
const findByIdMock = vi.hoisted(() => vi.fn())
const findByIdAndUpdateMock = vi.hoisted(() => vi.fn())
const findByIdAndDeleteMock = vi.hoisted(() => vi.fn())

vi.mock('./authority.model', () => ({
  Authority: {
    findOne: findOneMock,
    create: createMock,
    find: findMock,
    countDocuments: countDocumentsMock,
    findById: findByIdMock,
    findByIdAndUpdate: findByIdAndUpdateMock,
    findByIdAndDelete: findByIdAndDeleteMock,
  },
}))

vi.mock('../users/user.model', () => ({
  User: {
    findById: findByIdMock,
  },
}))

vi.mock('../departments/departments.model', () => ({
  Department: {
    find: findMock,
  },
}))

const mockUserId = '000000000000000000000001'
const mockDeptId1 = '000000000000000000000101'
const mockDeptId2 = '000000000000000000000102'

const mockCreateInput = {
  userId: mockUserId,
  departmentIds: [mockDeptId1, mockDeptId2],
  isActive: true,
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('authority service (mocked)', () => {
  it('createAuthority rejects user without privileged role', async () => {
    findByIdMock.mockResolvedValue({
      _id: mockUserId,
      role: 'CITIZEN',
    })

    const { authorityService } = await import('./authority.service')
    await expect(
      authorityService.createAuthority(mockCreateInput),
    ).rejects.toThrow('User must have AUTHORITY or HIGHER_AUTHORITY role')
  })

  it('createAuthority succeeds with new authority assignment', async () => {
    findByIdMock.mockResolvedValue({
      _id: mockUserId,
      role: 'AUTHORITY',
    })
    findOneMock.mockResolvedValue(null)
    findMock.mockResolvedValue([
      { _id: mockDeptId1, name: 'Water' },
      { _id: mockDeptId2, name: 'Sanitation' },
    ])
    createMock.mockResolvedValue({
      _id: 'auth-id-1',
      user: mockUserId,
      departments: [mockDeptId1, mockDeptId2],
      isActive: true,
    })

    const { authorityService } = await import('./authority.service')
    const result = await authorityService.createAuthority(mockCreateInput)

    expect(result.isActive).toBe(true)
    expect(createMock).toHaveBeenCalledTimes(1)
  })

  it('createAuthority rejects duplicate assignment for same user', async () => {
    findByIdMock.mockResolvedValue({
      _id: mockUserId,
      role: 'AUTHORITY',
    })
    findOneMock.mockResolvedValue({
      _id: 'existing-auth',
      user: mockUserId,
    })

    const { authorityService } = await import('./authority.service')
    await expect(
      authorityService.createAuthority(mockCreateInput),
    ).rejects.toThrow('Authority assignment already exists for this user')
  })
})
