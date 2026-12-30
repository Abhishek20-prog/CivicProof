import { getRemindersQueue } from './queues'
import { notificationService } from '../modules/notifications/notifications.service'
import { NotificationType } from '../modules/notifications/notifications.types'

const MILESTONE_HOURS = [10, 16, 21, 24, 29] as const

const REMINDER_TITLE = 'Reminder: complaint follow-up'
const REMINDER_BODY = 'Your complaint still needs attention.'

const createReminderInProcess = async (
  complaintId: string,
  recipientId: string,
  milestone: NotificationType,
  dedupKey: string,
): Promise<void> => {
  try {
    await notificationService.createNotification(recipientId, milestone, REMINDER_TITLE, REMINDER_BODY, 'IN_APP', {
      complaintId,
      dedupKey,
    })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[Reminder] failed:', err)
  }
}

/**
 * Schedules the 10h/16h/21h/24h/29h reminder milestones relative to the
 * complaint creation timestamp. When Redis is available the milestones run as
 * delayed BullMQ jobs in the REMINDERS queue (durable); otherwise they fall
 * back to in-process setTimeout so reminders still fire.
 */
export const scheduleReminderJobs = async (
  complaintId: string,
  recipientId: string,
  createdAt: Date = new Date(),
): Promise<void> => {
  for (const hours of MILESTONE_HOURS) {
    const dedupKey = `${complaintId}:REMINDER_${hours}H:IN_APP`
    const milestone = `REMINDER_${hours}H` as NotificationType
    const delayMs = Math.max(0, hours * 60 * 60 * 1000 - (Date.now() - createdAt.getTime()))
    const queue = getRemindersQueue()

    if (queue) {
      try {
        await queue.add('process-reminder', { complaintId, recipientId, milestone, dedupKey }, { delay: delayMs })
        // eslint-disable-next-line no-console
        console.info(`[Reminder] enqueued ${hours}h reminder for complaint ${complaintId} (delay ${delayMs}ms)`)
        continue
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[Reminder] queue enqueue failed, falling back to in-process:', err)
      }
    }

    // eslint-disable-next-line no-console
    console.info(`[Reminder] scheduling ${hours}h reminder for complaint ${complaintId} in ${delayMs}ms (in-process)`)
    setTimeout(() => {
      void createReminderInProcess(complaintId, recipientId, milestone, dedupKey)
    }, delayMs)
  }
}

export const enqueueReminderJobs = scheduleReminderJobs

export default scheduleReminderJobs