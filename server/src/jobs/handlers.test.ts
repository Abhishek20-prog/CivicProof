import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  processEvidenceScreeningJob,
  processComplaintNotificationJob,
  processOverdueWorkOrdersJob,
} from './handlers'
import { Evidence } from '../modules/evidence/evidence.model'
import { Complaint } from '../modules/complaints/complaints.model'
import { WorkOrder } from '../modules/work-orders/work-orders.model'
import { User } from '../modules/users/user.model'

vi.mock('../modules/evidence/evidence.model', () => ({
  Evidence: {
    findById: vi.fn(),
  },
}))

vi.mock('../modules/complaints/complaints.model', () => ({
  Complaint: {
    findById: vi.fn(),
  },
}))

vi.mock('../modules/work-orders/work-orders.model', () => ({
  WorkOrder: {
    updateMany: vi.fn(),
  },
}))

vi.mock('../modules/users/user.model', () => ({
  User: {
    findById: vi.fn().mockResolvedValue({ _id: '64f1a2b3c4d5e6f7a8b9c0d9', email: 'test@test.com' }),
  },
}))

vi.mock('../modules/notifications/notifications.model', () => ({
  Notification: {
    create: vi.fn().mockResolvedValue({ _id: 'notif-1' }),
  },
}))

describe('Background Job Handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('processEvidenceScreeningJob', () => {
    it('returns null when evidence does not exist', async () => {
      vi.mocked(Evidence.findById).mockResolvedValueOnce(null)

      const res = await processEvidenceScreeningJob({ evidenceId: 'ev-missing' })
      expect(res).toBeNull()
    })

    it('marks valid image evidence as CLEAN', async () => {
      const save = vi.fn().mockResolvedValueOnce(undefined)
      const doc = {
        _id: 'ev-1',
        mimeType: 'image/jpeg',
        fileSize: 1024 * 500,
        originalName: 'pothole.jpg',
        privacyScreeningStatus: 'PENDING',
        privacyScreeningNotes: null,
        save,
      }
      vi.mocked(Evidence.findById).mockResolvedValueOnce(doc as any)

      const res = await processEvidenceScreeningJob({ evidenceId: 'ev-1' })
      expect(res?.status).toBe('CLEAN')
      expect(doc.privacyScreeningStatus).toBe('CLEAN')
      expect(save).toHaveBeenCalledTimes(1)
    })

    it('blocks unsupported MIME types', async () => {
      const save = vi.fn().mockResolvedValueOnce(undefined)
      const doc = {
        _id: 'ev-2',
        mimeType: 'application/x-msdownload',
        fileSize: 2048,
        originalName: 'payload.exe',
        privacyScreeningStatus: 'PENDING',
        privacyScreeningNotes: null,
        save,
      }
      vi.mocked(Evidence.findById).mockResolvedValueOnce(doc as any)

      const res = await processEvidenceScreeningJob({ evidenceId: 'ev-2' })
      expect(res?.status).toBe('BLOCKED')
      expect(doc.privacyScreeningStatus).toBe('BLOCKED')
      expect(save).toHaveBeenCalledTimes(1)
    })

    it('flags filenames matching sensitive PII patterns', async () => {
      const save = vi.fn().mockResolvedValueOnce(undefined)
      const doc = {
        _id: 'ev-3',
        mimeType: 'image/png',
        fileSize: 4096,
        originalName: 'aadhaar_copy.png',
        privacyScreeningStatus: 'PENDING',
        privacyScreeningNotes: null,
        save,
      }
      vi.mocked(Evidence.findById).mockResolvedValueOnce(doc as any)

      const res = await processEvidenceScreeningJob({ evidenceId: 'ev-3' })
      expect(res?.status).toBe('FLAGGED')
      expect(doc.privacyScreeningStatus).toBe('FLAGGED')
      expect(save).toHaveBeenCalledTimes(1)
    })
  })

  describe('processComplaintNotificationJob', () => {
    it('dispatches notification when complaint exists', async () => {
      const mockComplaintId = '64f1a2b3c4d5e6f7a8b9c0d1'
      const lean = vi.fn().mockResolvedValueOnce({ status: 'PENDING', citizenName: 'Abhishek' })
      const select = vi.fn().mockReturnValueOnce({ lean })
      vi.mocked(Complaint.findById).mockReturnValueOnce({ select } as any)

      const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {})
      const res = await processComplaintNotificationJob({
        complaintId: mockComplaintId,
        citizenId: '64f1a2b3c4d5e6f7a8b9c0d9',
        event: 'COMPLAINT_CREATED',
        status: 'PENDING',
      })

      expect(res).toEqual({
        dispatched: true,
        event: 'COMPLAINT_CREATED',
        complaintId: mockComplaintId,
      })
      expect(infoSpy).toHaveBeenCalledTimes(1)
      infoSpy.mockRestore()
    })

    it('returns dispatched=false when complaint is missing', async () => {
      const mockMissingId = '64f1a2b3c4d5e6f7a8b9c0d2'
      const lean = vi.fn().mockResolvedValueOnce(null)
      const select = vi.fn().mockReturnValueOnce({ lean })
      vi.mocked(Complaint.findById).mockReturnValueOnce({ select } as any)

      const res = await processComplaintNotificationJob({
        complaintId: mockMissingId,
        citizenId: '64f1a2b3c4d5e6f7a8b9c0d9',
        event: 'COMPLAINT_STATUS_UPDATED',
        status: 'IN_PROGRESS',
      })

      expect(res.dispatched).toBe(false)
    })
  })

  describe('processOverdueWorkOrdersJob', () => {
    it('marks past-deadline active work orders as OVERDUE', async () => {
      vi.mocked(WorkOrder.updateMany).mockResolvedValueOnce({ modifiedCount: 3 } as any)
      const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {})

      const res = await processOverdueWorkOrdersJob()
      expect(res.updatedCount).toBe(3)
      expect(WorkOrder.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          status: { $in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS'] },
          deadline: expect.objectContaining({ $lt: expect.any(Date) }),
        }),
        { $set: { status: 'OVERDUE' } },
      )
      infoSpy.mockRestore()
    })
  })
})
