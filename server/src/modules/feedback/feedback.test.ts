import { describe, it, expect, vi, beforeEach } from 'vitest'

const findOneMock = vi.hoisted(() => vi.fn())
const createMock = vi.hoisted(() => vi.fn())
const countDocumentsMock = vi.hoisted(() => vi.fn())
const findByIdMock = vi.hoisted(() => vi.fn())
const findByIdAndUpdateMock = vi.hoisted(() => vi.fn())

vi.mock('./feedback.model', () => ({
  Feedback: {
    findOne: findOneMock,
    create: createMock,
    countDocuments: countDocumentsMock,
    findById: findByIdMock,
    findByIdAndUpdate: findByIdAndUpdateMock,
  },
}))

vi.mock('../complaints/complaints.model', () => ({
  Complaint: {
    findById: findByIdMock,
    findOne: findOneMock,
  },
}))

vi.mock('../users/user.model', () => ({
  User: {
    findById: findByIdMock,
  },
}))

const mockFiledById = '000000000000000000000001'
const mockComplaintId = '000000000000000000000101'

const mockCreateInput = {
  complaintId: mockComplaintId,
  type: 'CHALLENGE' as const,
  reason: 'This complaint resolution does not address the reported issue adequately.',
  description: 'The street light issue remains unresolved despite the complaint status.',
}

/** Query chain mock: returns the value when awaited. */
function query(value: unknown) {
  return { lean: vi.fn().mockResolvedValue(value) }
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('feedback service (mocked)', () => {
  it('successfully creates a feedback item', async () => {
    const mockCreated = {
      _id: '000000000000000000000201',
      complaint: mockComplaintId,
      filedBy: mockFiledById,
      type: 'CHALLENGE',
      reason: mockCreateInput.reason,
      description: mockCreateInput.description,
      status: 'OPEN',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    findByIdMock.mockReturnValue(query({ _id: mockComplaintId }))
    findOneMock.mockResolvedValue(null)
    countDocumentsMock.mockResolvedValue(0)
    createMock.mockResolvedValue(mockCreated)

    const { feedbackService } = await import('./feedback.service')

    const result = await feedbackService.createFeedback(
      mockCreateInput,
      mockFiledById,
    )

    expect(result).toEqual(mockCreated)
    expect(createMock).toHaveBeenCalledTimes(1)
  })

  it('rejects feedback on a closed complaint', async () => {
    findByIdMock.mockReturnValue(query({ _id: mockComplaintId, status: 'CLOSED' }))

    const { feedbackService } = await import('./feedback.service')

    await expect(
      feedbackService.createFeedback(mockCreateInput, mockFiledById),
    ).rejects.toThrow('closed complaint')
  })

  it('rejects duplicate open feedback for same complaint', async () => {
    findByIdMock.mockReturnValue(query({ _id: mockComplaintId, status: 'RESOLVED' }))
    findOneMock.mockResolvedValue({ _id: 'existing' })

    const { feedbackService } = await import('./feedback.service')

    await expect(
      feedbackService.createFeedback(mockCreateInput, mockFiledById),
    ).rejects.toThrow('already have an open feedback item')
  })

  it('rejects beyond daily feedback limit', async () => {
    findByIdMock.mockReturnValue(query({ _id: mockComplaintId, status: 'RESOLVED' }))
    findOneMock.mockResolvedValue(null)
    countDocumentsMock.mockResolvedValue(3)

    const { feedbackService } = await import('./feedback.service')

    await expect(
      feedbackService.createFeedback(mockCreateInput, mockFiledById),
    ).rejects.toThrow('Daily feedback submission limit')
  })

  it('updates an open feedback item', async () => {
    const mockUpdated = {
      _id: '000000000000000000000201',
      complaint: mockComplaintId,
      filedBy: mockFiledById,
      type: 'CHALLENGE',
      reason: 'Updated reason',
      description: 'Updated description',
      status: 'OPEN',
    }

    findByIdMock.mockReturnValueOnce(query({ ...mockUpdated, filedBy: mockFiledById }))
    findByIdAndUpdateMock.mockReturnValue(query(mockUpdated))

    const { feedbackService } = await import('./feedback.service')

    const result = await feedbackService.updateFeedback(
      mockUpdated._id,
      { reason: 'Updated reason' },
      mockFiledById,
    )

    expect(result).toEqual(mockUpdated)
    expect(findByIdAndUpdateMock).toHaveBeenCalledTimes(1)
  })

  it('rejects updating a non-open feedback item', async () => {
    findByIdMock.mockReturnValueOnce(
      query({
        _id: '000000000000000000000201',
        filedBy: mockFiledById,
        status: 'RESOLVED',
      }),
    )

    const { feedbackService } = await import('./feedback.service')

    await expect(
      feedbackService.updateFeedback('000000000000000000000201', {}, mockFiledById),
    ).rejects.toThrow('Only open feedback items can be updated')
  })

  it('reviews a feedback item as resolved', async () => {
    const mockReviewed = {
      _id: '000000000000000000000201',
      complaint: mockComplaintId,
      filedBy: mockFiledById,
      status: 'RESOLVED',
      resolutionNotes: 'Issue addressed',
    }

    findByIdMock.mockReturnValueOnce(query({ ...mockReviewed, status: 'OPEN' }))
    findByIdAndUpdateMock.mockReturnValue(query(mockReviewed))

    const { feedbackService } = await import('./feedback.service')

    const result = await feedbackService.reviewFeedback(
      mockReviewed._id,
      { status: 'RESOLVED', resolutionNotes: 'Issue addressed' },
      '000000000000000000000301',
    )

    expect(result).toEqual(mockReviewed)
  })
})
