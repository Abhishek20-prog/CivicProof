import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  createComplaintSchema,
  updateComplaintSchema,
  complaintIdParamSchema,
  complaintFiltersSchema,
} from './complaints.validation'

const findOneMock = vi.hoisted(() => vi.fn())
const createMock = vi.hoisted(() => vi.fn())
const findMock = vi.hoisted(() => vi.fn())
const countDocumentsMock = vi.hoisted(() => vi.fn())
const findByIdMock = vi.hoisted(() => vi.fn())
const findByIdAndUpdateMock = vi.hoisted(() => vi.fn())
const findByIdAndDeleteMock = vi.hoisted(() => vi.fn())

vi.mock('./complaints.model', () => ({
  Complaint: {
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
  User: {},
}))

vi.mock('../departments/departments.model', () => ({
  Department: {
    findById: findByIdMock,
  },
  DepartmentCategory: {
    findById: findByIdMock,
  },
}))

const mockCitizenId = '000000000000000000000001'
const mockDepartmentId = '000000000000000000000101'
const mockCategoryId = '000000000000000000000102'

const mockCreateInput = {
  department: mockDepartmentId,
  category: mockCategoryId,
  description: 'This is a test complaint about a broken street light that needs fixing urgently.',
  severity: 'MEDIUM' as const,
  evidenceUrls: [],
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('complaints validation schema', () => {
  it('validates a complete create complaint input', () => {
    const result = createComplaintSchema.safeParse(mockCreateInput)
    expect(result.success).toBe(true)
  })

  it('rejects missing department', () => {
    const result = createComplaintSchema.safeParse({
      ...mockCreateInput,
      department: '',
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing category', () => {
    const result = createComplaintSchema.safeParse({
      ...mockCreateInput,
      category: '',
    })
    expect(result.success).toBe(false)
  })

  it('rejects description shorter than 10 characters', () => {
    const result = createComplaintSchema.safeParse({
      ...mockCreateInput,
      description: 'too short',
    })
    expect(result.success).toBe(false)
  })

  it('rejects description longer than 2000 characters', () => {
    const result = createComplaintSchema.safeParse({
      ...mockCreateInput,
      description: 'a'.repeat(2001),
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid severity', () => {
    const result = createComplaintSchema.safeParse({
      ...mockCreateInput,
      severity: 'INVALID',
    })
    expect(result.success).toBe(false)
  })

  it('validates update complaint schema with status', () => {
    const result = updateComplaintSchema.safeParse({ status: 'RESOLVED' })
    expect(result.success).toBe(true)
  })

  it('validates complaint id param', () => {
    const result = complaintIdParamSchema.safeParse({ id: mockCitizenId })
    expect(result.success).toBe(true)
  })

  it('rejects empty complaint id param', () => {
    const result = complaintIdParamSchema.safeParse({ id: '' })
    expect(result.success).toBe(false)
  })

  it('validates complaint filters', () => {
    const result = complaintFiltersSchema.safeParse({
      status: 'PENDING',
      page: '1',
      limit: '20',
    })
    expect(result.success).toBe(true)
  })

  it('validates empty complaint filters', () => {
    const result = complaintFiltersSchema.safeParse({})
    expect(result.success).toBe(true)
  })

  it('rejects invalid filter status', () => {
    const result = complaintFiltersSchema.safeParse({
      status: 'INVALID_STATUS',
    })
    expect(result.success).toBe(false)
  })
})

describe('complaint service (mocked)', () => {
  it('successfully creates a complaint', async () => {
    const mockCreated = {
      _id: mockCitizenId,
      citizenId: mockCitizenId,
      citizenName: 'Test Citizen',
      department: mockDepartmentId,
      category: mockCategoryId,
      description: mockCreateInput.description,
      severity: 'MEDIUM',
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    findByIdMock.mockResolvedValue({ _id: mockDepartmentId })
    findByIdMock.mockResolvedValueOnce({ _id: mockCategoryId })
    findOneMock.mockResolvedValue(null)
    createMock.mockResolvedValue(mockCreated)

    const { complaintService } = await import('./complaints.service')

    const result = await complaintService.createComplaint(
      mockCreateInput,
      mockCitizenId,
      'Test Citizen',
    )

    expect(result).toEqual(mockCreated)
    expect(createMock).toHaveBeenCalledTimes(1)
  })

  it('rejects duplicate complaint from same citizen with same description', async () => {
    findByIdMock.mockResolvedValue({ _id: mockDepartmentId })
    findByIdMock.mockResolvedValueOnce({ _id: mockCategoryId })
    countDocumentsMock.mockResolvedValueOnce(0) // daily rate limit check
    countDocumentsMock.mockResolvedValueOnce(1) // identical submission check
    findOneMock.mockResolvedValue(null)

    const { complaintService } = await import('./complaints.service')

    await expect(
      complaintService.createComplaint(mockCreateInput, mockCitizenId, null),
    ).rejects.toThrow('similar complaint was already submitted')
  })
})
