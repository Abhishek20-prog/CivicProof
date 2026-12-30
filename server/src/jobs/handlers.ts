import { Evidence } from '../modules/evidence/evidence.model'
import { Complaint } from '../modules/complaints/complaints.model'
import { WorkOrder } from '../modules/work-orders/work-orders.model'
import { notificationService } from '../modules/notifications/notifications.service'
import { NotificationType } from '../modules/notifications/notifications.types'

export interface EvidenceScreeningJobData {
  evidenceId: string
}

export interface ComplaintNotificationJobData {
  complaintId: string
  citizenId: string
  event: 'COMPLAINT_CREATED' | 'COMPLAINT_STATUS_UPDATED'
  status: string
}

export interface ReminderJobData {
  complaintId: string
  recipientId: string
  milestone: NotificationType
  dedupKey: string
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
      ? await (query as any).select('status citizenName citizenId').lean()
      : await query
  if (!complaint) {
    return { dispatched: false, event: data.event, complaintId: data.complaintId }
  }

  const citizenId = (complaint.citizenId as any)?.toString?.() ?? data.citizenId
  const channels: NotificationType[] = ['COMPLAINT_CREATED', 'COMPLAINT_STATUS_UPDATED']
  if (!channels.includes(data.event as NotificationType)) {
    // eslint-disable-next-line no-console
    console.warn(`[Notification] Unsupported event ${data.event} for complaint ${data.complaintId}`)
    return { dispatched: false, event: data.event, complaintId: data.complaintId }
  }

  const title =
    data.event === 'COMPLAINT_CREATED'
      ? 'Complaint registered'
      : `Complaint status updated: ${data.status}`
  const body =
    data.event === 'COMPLAINT_CREATED'
      ? `Your complaint "${complaint.citizenName ?? ''}" has been registered.`
      : `The status of your complaint is now ${data.status}.`

  await notificationService.createNotification(citizenId, data.event as NotificationType, title, body, 'IN_APP', {
    complaintId: data.complaintId,
    dedupKey: `${data.complaintId}:${data.event}:IN_APP`,
  })

  // eslint-disable-next-line no-console
  console.info(
    `[Notification] ${data.event} for complaint ${data.complaintId} (citizen=${citizenId}, status=${data.status})`,
  )

  return { dispatched: true, event: data.event, complaintId: data.complaintId }
}

export const processReminderJob = async (
  data: ReminderJobData,
): Promise<{ dispatched: boolean; milestone: NotificationType; complaintId: string }> => {
  const complaint = await Complaint.findById(data.complaintId).select('citizenName citizenId').lean()
  if (!complaint) {
    return { dispatched: false, milestone: data.milestone, complaintId: data.complaintId }
  }

  const citizenId = (complaint.citizenId as any)?.toString?.() ?? data.recipientId
  const title = 'Reminder: complaint follow-up'
  const body = `Your complaint "${complaint.citizenName ?? ''}" still needs attention.`

  await notificationService.createNotification(citizenId, data.milestone, title, body, 'IN_APP', {
    complaintId: data.complaintId,
    dedupKey: data.dedupKey,
  })

  // eslint-disable-next-line no-console
  console.info(`[Reminder] ${data.milestone} for complaint ${data.complaintId} (citizen=${citizenId})`)

  return { dispatched: true, milestone: data.milestone, complaintId: data.complaintId }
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
