import { Evidence } from '../modules/evidence/evidence.model'
import { Complaint } from '../modules/complaints/complaints.model'
import { WorkOrder } from '../modules/work-orders/work-orders.model'

export interface EvidenceScreeningJobData {
  evidenceId: string
}

export interface ComplaintNotificationJobData {
  complaintId: string
  citizenId: string
  event: 'COMPLAINT_CREATED' | 'COMPLAINT_STATUS_UPDATED'
  status: string
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'application/pdf',
])

const MAX_EVIDENCE_BYTES = 25 * 1024 * 1024
const SENSITIVE_NAME_PATTERN = /(aadhaar|aadhar|pan[_-]?card|passport|ssn|private[_-]?key|password)/i

export const processEvidenceScreeningJob = async (
  data: EvidenceScreeningJobData,
): Promise<{ status: string; notes: string } | null> => {
  const evidence = await Evidence.findById(data.evidenceId)
  if (!evidence) {
    return null
  }

  if (evidence.privacyScreeningStatus !== 'PENDING') {
    return {
      status: evidence.privacyScreeningStatus,
      notes: evidence.privacyScreeningNotes ?? 'Already screened',
    }
  }

  let nextStatus: 'CLEAN' | 'FLAGGED' | 'BLOCKED' = 'CLEAN'
  let notes = 'Automated privacy screening passed'

  if (!ALLOWED_MIME_TYPES.has(evidence.mimeType)) {
    nextStatus = 'BLOCKED'
    notes = `Unsupported media type blocked: ${evidence.mimeType}`
  } else if (evidence.fileSize > MAX_EVIDENCE_BYTES) {
    nextStatus = 'FLAGGED'
    notes = `File size (${evidence.fileSize} bytes) exceeds automated threshold; manual review required`
  } else if (SENSITIVE_NAME_PATTERN.test(evidence.originalName)) {
    nextStatus = 'FLAGGED'
    notes = 'Filename matched sensitive PII pattern; manual privacy review required'
  }

  evidence.privacyScreeningStatus = nextStatus
  evidence.privacyScreeningNotes = notes
  await evidence.save()

  return { status: nextStatus, notes }
}

export const processComplaintNotificationJob = async (
  data: ComplaintNotificationJobData,
): Promise<{ dispatched: boolean; event: string; complaintId: string }> => {
  const query = Complaint.findById(data.complaintId)
  const complaint =
    query && typeof (query as any).select === 'function'
      ? await (query as any).select('status citizenName').lean()
      : await query
  if (!complaint) {
    return { dispatched: false, event: data.event, complaintId: data.complaintId }
  }

  // eslint-disable-next-line no-console
  console.info(
    `[Notification] ${data.event} for complaint ${data.complaintId} (citizen=${data.citizenId}, status=${data.status})`,
  )

  return { dispatched: true, event: data.event, complaintId: data.complaintId }
}

export const processOverdueWorkOrdersJob = async (): Promise<{ updatedCount: number }> => {
  const now = new Date()
  const result = await WorkOrder.updateMany(
    {
      status: { $in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS'] },
      deadline: { $lt: now },
    },
    {
      $set: { status: 'OVERDUE' },
    },
  )

  const updatedCount = result.modifiedCount ?? 0
  if (updatedCount > 0) {
    // eslint-disable-next-line no-console
    console.info(`[SLA] Marked ${updatedCount} overdue work order(s) as OVERDUE`)
  }

  return { updatedCount }
}
