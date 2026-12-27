import { describe, it, expect, vi, beforeEach } from 'vitest'
import { submitApplicationSchema } from './verification.validation'
import { verificationService } from './verification.service'
import { VerificationApplication } from './verification.model'
import { User } from '../users/user.model'
import { AuditLog } from './audit-log.model'

vi.mock('./verification.model', () => ({
  VerificationApplication: {
    findById: vi.fn(),
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
  },
}))

vi.mock('../users/user.model', () => ({
  User: {
    findByIdAndUpdate: vi.fn(),
  },
}))

vi.mock('./audit-log.model', () => ({
  AuditLog: {
    create: vi.fn(),
  },
}))

describe('Verification validation & review security', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rejects unsupported executable document types and missing declarations', () => {
    const invalid = submitApplicationSchema.safeParse({
      requestedRole: 'AUTHORITY',
      personalInfo: {
        fullLegalName: 'Abhishek Kumar',
        professionalEmail: 'abhishek@gov.in',
        contactNumber: '+919876543210',
      },
      employmentInfo: {
        departmentName: 'Public Works Department',
        officeName: 'PWD North',
        designation: 'Executive Engineer',
        employeeId: 'EMP-1024',
        workLocation: 'Civil Lines, Delhi',
        jurisdiction: 'North Delhi',
      },
      documents: [
        {
          docType: 'EMPLOYEE_ID_CARD',
          originalName: 'malware.exe',
          mimeType: 'application/x-msdownload',
          fileSize: 1024,
          cloudinaryPublicId: 'civicproof/verification-private/u1/doc1',
        },
      ],
      declarationAccepted: false,
      consentAccepted: false,
    })

    expect(invalid.success).toBe(false)
  })

  it('blocks applicants from approving their own verification application', async () => {
    vi.mocked(VerificationApplication.findById).mockResolvedValueOnce({
      _id: 'app-1',
      userId: 'user-123',
      requestedRole: 'AUTHORITY',
      status: 'SUBMITTED',
    } as any)

    await expect(
      verificationService.reviewApplication('app-1', 'user-123', 'HIGHER_AUTHORITY', {
        status: 'APPROVED',
      }),
    ).rejects.toThrow('Applicants cannot review or approve their own application')
  })

  it('grants requested role and writes audit log when approved by another reviewer', async () => {
    const save = vi.fn().mockResolvedValueOnce(undefined)
    vi.mocked(VerificationApplication.findById).mockResolvedValueOnce({
      _id: 'app-2',
      userId: '507f1f77bcf86cd799439011',
      requestedRole: 'SUPERVISOR',
      status: 'SUBMITTED',
      save,
    } as any)

    await verificationService.reviewApplication(
      'app-2',
      '507f1f77bcf86cd799439099',
      'HIGHER_AUTHORITY',
      { status: 'APPROVED', reviewNotes: 'Verified employment records' },
    )

    expect(save).toHaveBeenCalledTimes(1)
    expect(User.findByIdAndUpdate).toHaveBeenCalledWith('507f1f77bcf86cd799439011', {
      $set: {
        role: 'SUPERVISOR',
        verificationStatus: 'APPROVED',
      },
    })
    expect(AuditLog.create).toHaveBeenCalledTimes(2)
  })
})
