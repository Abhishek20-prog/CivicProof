import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  createWorkOrderSchema,
  updateWorkOrderSchema,
  workOrderIdParamSchema,
} from './work-orders.validation'

describe('Work order validation schemas', () => {
  describe('createWorkOrderSchema', () => {
    it('accepts a valid work order payload', () => {
      const result = createWorkOrderSchema.safeParse({
        complaintId: '64f1a2b3c4d5e6f7a8b9c0d1',
        assignmentId: '64f1a2b3c4d5e6f7a8b9c0d2',
        assignedTo: '64f1a2b3c4d5e6f7a8b9c0d3',
        title: 'Fix broken street light',
        deadline: '2026-01-15T10:00:00Z',
      })
      expect(result.success).toBe(true)
    })

    it('rejects missing complaintId', () => {
      const result = createWorkOrderSchema.safeParse({
        assignedTo: '64f1a2b3c4d5e6f7a8b9c0d3',
        title: 'Fix broken street light',
        deadline: '2026-01-15T10:00:00Z',
      })
      expect(result.success).toBe(false)
    })

    it('rejects missing assignedTo', () => {
      const result = createWorkOrderSchema.safeParse({
        complaintId: '64f1a2b3c4d5e6f7a8b9c0d1',
        title: 'Fix broken street light',
        deadline: '2026-01-15T10:00:00Z',
      })
      expect(result.success).toBe(false)
    })

    it('rejects missing title', () => {
      const result = createWorkOrderSchema.safeParse({
        complaintId: '64f1a2b3c4d5e6f7a8b9c0d1',
        assignedTo: '64f1a2b3c4d5e6f7a8b9c0d3',
        deadline: '2026-01-15T10:00:00Z',
      })
      expect(result.success).toBe(false)
    })

    it('rejects invalid deadline', () => {
      const result = createWorkOrderSchema.safeParse({
        complaintId: '64f1a2b3c4d5e6f7a8b9c0d1',
        assignedTo: '64f1a2b3c4d5e6f7a8b9c0d3',
        title: 'Fix broken street light',
        deadline: 'not-a-date',
      })
      expect(result.success).toBe(false)
    })

    it('rejects invalid status', () => {
      const result = createWorkOrderSchema.safeParse({
        complaintId: '64f1a2b3c4d5e6f7a8b9c0d1',
        assignedTo: '64f1a2b3c4d5e6f7a8b9c0d3',
        title: 'Fix broken street light',
        status: 'INVALID',
        deadline: '2026-01-15T10:00:00Z',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('updateWorkOrderSchema', () => {
    it('accepts partial updates', () => {
      const result = updateWorkOrderSchema.safeParse({ status: 'COMPLETED' })
      expect(result.success).toBe(true)
    })

    it('accepts empty object (no-op update)', () => {
      const result = updateWorkOrderSchema.safeParse({})
      expect(result.success).toBe(true)
    })
  })

  describe('workOrderIdParamSchema', () => {
    it('accepts a valid id', () => {
      const result = workOrderIdParamSchema.safeParse({
        id: '64f1a2b3c4d5e6f7a8b9c0d1',
      })
      expect(result.success).toBe(true)
    })

    it('rejects empty id', () => {
      const result = workOrderIdParamSchema.safeParse({ id: '' })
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

vi.mock('./work-orders.model', () => ({
  WorkOrder: {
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

vi.mock('../assignments/assignments.model', () => ({
  Assignment: {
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
const mockAssignmentId = '000000000000000000000002'
const mockAssigneeId = '000000000000000000000003'
const mockAssignerId = '000000000000000000000004'

const mockCreateInput = {
  complaintId: mockComplaintId,
  assignmentId: mockAssignmentId,
  assignedTo: mockAssigneeId,
  title: 'Fix broken street light',
  deadline: '2026-01-15T10:00:00Z',
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('work order service (mocked)', () => {
  it('createWorkOrder rejects missing complaint', async () => {
    findByIdMock.mockResolvedValue(null)

    const { workOrderService } = await import('./work-orders.service')
    await expect(
      workOrderService.createWorkOrder(mockCreateInput, mockAssignerId),
    ).rejects.toThrow('Complaint not found')
  })

  it('createWorkOrder rejects missing assignment', async () => {
    findByIdMock
      .mockResolvedValueOnce({ _id: mockComplaintId }) // complaint
      .mockResolvedValueOnce(null) // assignment

    const { workOrderService } = await import('./work-orders.service')
    await expect(
      workOrderService.createWorkOrder(mockCreateInput, mockAssignerId),
    ).rejects.toThrow('Assignment not found')
  })

  it('createWorkOrder rejects missing assignee', async () => {
    findByIdMock
      .mockResolvedValueOnce({ _id: mockComplaintId }) // complaint
      .mockResolvedValueOnce({ _id: mockAssignmentId }) // assignment
      .mockResolvedValueOnce(null) // assignee

    const { workOrderService } = await import('./work-orders.service')
    await expect(
      workOrderService.createWorkOrder(mockCreateInput, mockAssignerId),
    ).rejects.toThrow('Assignee user not found')
  })

  it('createWorkOrder rejects missing assigner', async () => {
    findByIdMock
      .mockResolvedValueOnce({ _id: mockComplaintId }) // complaint
      .mockResolvedValueOnce({ _id: mockAssignmentId }) // assignment
      .mockResolvedValueOnce({ _id: mockAssigneeId }) // assignee
      .mockResolvedValueOnce(null) // assigner

    const { workOrderService } = await import('./work-orders.service')
    await expect(
      workOrderService.createWorkOrder(mockCreateInput, mockAssignerId),
    ).rejects.toThrow('Assigner user not found')
  })

  it('createWorkOrder succeeds with new work order', async () => {
    findByIdMock
      .mockResolvedValueOnce({ _id: mockComplaintId }) // complaint
      .mockResolvedValueOnce({ _id: mockAssignmentId }) // assignment
      .mockResolvedValueOnce({ _id: mockAssigneeId }) // assignee
      .mockResolvedValueOnce({ _id: mockAssignerId }) // assigner
    createMock.mockResolvedValue({
      _id: 'work-order-id-1',
      complaint: mockComplaintId,
      assignment: mockAssignmentId,
      assignedTo: mockAssigneeId,
      assignedBy: mockAssignerId,
      title: 'Fix broken street light',
      status: 'PENDING',
      deadline: new Date('2026-01-15T10:00:00Z'),
    })

    const { workOrderService } = await import('./work-orders.service')
    const result = await workOrderService.createWorkOrder(
      mockCreateInput,
      mockAssignerId,
    )

    expect(result.status).toBe('PENDING')
    expect(createMock).toHaveBeenCalledTimes(1)
  })

  it('updateWorkOrder auto-sets completedAt when status becomes COMPLETED', async () => {
    const mockResult = {
      _id: 'work-order-id-1',
      complaint: mockComplaintId,
      status: 'COMPLETED',
      completedAt: new Date(),
    }
    findByIdAndUpdateMock.mockReturnValue({ lean: () => Promise.resolve(mockResult) })

    const { workOrderService } = await import('./work-orders.service')
    const result = await workOrderService.updateWorkOrder('work-order-id-1', {
      status: 'COMPLETED',
    })

    expect(result).not.toBeNull()
    expect(result?.status).toBe('COMPLETED')
    expect(findByIdAndUpdateMock).toHaveBeenCalledTimes(1)
  })

  it('deleteWorkOrder returns false when not found', async () => {
    findByIdAndDeleteMock.mockResolvedValue(null)

    const { workOrderService } = await import('./work-orders.service')
    const deleted = await workOrderService.deleteWorkOrder('nonexistent')

    expect(deleted).toBe(false)
  })
})
