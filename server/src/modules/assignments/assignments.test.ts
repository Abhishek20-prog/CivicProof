import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  createAssignmentSchema,
  updateAssignmentSchema,
  assignmentIdParamSchema,
} from './assignments.validation'

describe('Assignment validation schemas', () => {
  describe('createAssignmentSchema', () => {
    it('accepts a valid assignment payload', () => {
      const result = createAssignmentSchema.safeParse({
        complaintId: '64f1a2b3c4d5e6f7a8b9c0d1',
        assignedTo: '64f1a2b3c4d5e6f7a8b9c0d2',
        status: 'ASSIGNED',
        notes: 'Please handle this complaint',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.status).toBe('ASSIGNED')
      }
    })

    it('rejects missing complaintId', () => {
      const result = createAssignmentSchema.safeParse({
        assignedTo: '64f1a2b3c4d5e6f7a8b9c0d2',
      })
      expect(result.success).toBe(false)
    })

    it('rejects missing assignedTo', () => {
      const result = createAssignmentSchema.safeParse({
        complaintId: '64f1a2b3c4d5e6f7a8b9c0d1',
      })
      expect(result.success).toBe(false)
    })

    it('rejects invalid status', () => {
      const result = createAssignmentSchema.safeParse({
        complaintId: '64f1a2b3c4d5e6f7a8b9c0d1',
        assignedTo: '64f1a2b3c4d5e6f7a8b9c0d2',
        status: 'INVALID',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('updateAssignmentSchema', () => {
    it('accepts partial updates', () => {
      const result = updateAssignmentSchema.safeParse({ status: 'COMPLETED' })
      expect(result.success).toBe(true)
    })

    it('accepts empty object (no-op update)', () => {
      const result = updateAssignmentSchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })

  describe('assignmentIdParamSchema', () => {
    it('accepts a valid id', () => {
      const result = assignmentIdParamSchema.safeParse({
        id: '64f1a2b3c4d5e6f7a8b9c0d1',
      })
      expect(result.success).toBe(true)
    })

    it('rejects empty id', () => {
      const result = assignmentIdParamSchema.safeParse({ id: '' })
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

vi.mock('./assignments.model', () => ({
  Assignment: {
    findOne: findOneMock,
    create: createMock,
    find: findMock,
    countDocuments: countDocumentsMock,
    findById: findByIdMock,
    findByIdAndUpdate: findByIdAndUpdateMock,
    findByIdAndDelete: findByIdAndDeleteMock,
  },
}))

vi.mock('../complaints/complaints.model', () => ({
  Complaint: {
    findById: findByIdMock,
  },
}))

vi.mock('../users/user.model', () => ({
  User: {
    findById: findByIdMock,
  },
}))

vi.mock('../departments/departments.model', () => ({
  Department: {
    findById: findByIdMock,
  },
}))

const mockComplaintId = '000000000000000000000001'
const mockAssigneeId = '000000000000000000000002'
const mockAssignerId = '000000000000000000000003'

const mockCreateInput = {
  complaintId: mockComplaintId,
  assignedTo: mockAssigneeId,
  status: 'ASSIGNED' as const,
  notes: 'Test assignment',
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('assignment service (mocked)', () => {
  it('createAssignment rejects missing complaint', async () => {
    findByIdMock.mockResolvedValue(null)

    const { assignmentService } = await import('./assignments.service')
    await expect(
      assignmentService.createAssignment(mockCreateInput, mockAssignerId),
    ).rejects.toThrow('Complaint not found')
  })

  it('createAssignment rejects missing assignee', async () => {
    findByIdMock
      .mockResolvedValueOnce({ _id: mockComplaintId }) // complaint
      .mockResolvedValueOnce(null) // assignee

    const { assignmentService } = await import('./assignments.service')
    await expect(
      assignmentService.createAssignment(mockCreateInput, mockAssignerId),
    ).rejects.toThrow('Assignee user not found')
  })

  it('createAssignment rejects missing assigner', async () => {
    findByIdMock
      .mockResolvedValueOnce({ _id: mockComplaintId }) // complaint
      .mockResolvedValueOnce({ _id: mockAssigneeId }) // assignee
      .mockResolvedValueOnce(null) // assigner

    const { assignmentService } = await import('./assignments.service')
    await expect(
      assignmentService.createAssignment(mockCreateInput, mockAssignerId),
    ).rejects.toThrow('Assigner user not found')
  })

  it('createAssignment succeeds with new assignment', async () => {
    findByIdMock
      .mockResolvedValueOnce({ _id: mockComplaintId }) // complaint
      .mockResolvedValueOnce({ _id: mockAssigneeId }) // assignee
      .mockResolvedValueOnce({ _id: mockAssignerId }) // assigner
    findOneMock.mockResolvedValue(null)
    createMock.mockResolvedValue({
      _id: 'assign-id-1',
      complaint: mockComplaintId,
      assignedTo: mockAssigneeId,
      assignedBy: mockAssignerId,
      status: 'ASSIGNED',
      notes: 'Test assignment',
    })

    const { assignmentService } = await import('./assignments.service')
    const result = await assignmentService.createAssignment(mockCreateInput, mockAssignerId)

    expect(result.status).toBe('ASSIGNED')
    expect(createMock).toHaveBeenCalledTimes(1)
  })

  it('createAssignment rejects existing active assignment on complaint', async () => {
    findByIdMock
      .mockResolvedValueOnce({ _id: mockComplaintId }) // complaint
      .mockResolvedValueOnce({ _id: mockAssigneeId }) // assignee
      .mockResolvedValueOnce({ _id: mockAssignerId }) // assigner
    findOneMock.mockResolvedValue({
      _id: 'existing-assign',
      complaint: mockComplaintId,
      status: 'ASSIGNED',
    })

    const { assignmentService } = await import('./assignments.service')
    await expect(
      assignmentService.createAssignment(mockCreateInput, mockAssignerId),
    ).rejects.toThrow('Complaint already has an active assignment')
  })
})
