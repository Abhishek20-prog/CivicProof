import { Queue } from 'bullmq'
import type { Redis as RedisClient } from 'ioredis'
import { createBullMQConnection, isRedisConnected } from '../config/redis'
import {
  processComplaintNotificationJob,
  processEvidenceScreeningJob,
  processReminderJob,
  type ComplaintNotificationJobData,
  type EvidenceScreeningJobData,
  type ReminderJobData,
} from './handlers'

export const QUEUE_NAMES = {
  EVIDENCE_SCREENING: 'evidence-screening',
  COMPLAINT_NOTIFICATIONS: 'complaint-notifications',
  REMINDERS: 'reminders',
  WORK_ORDER_SLA: 'work-order-sla',
} as const

let queueConnection: RedisClient | null = null
let evidenceQueue: Queue<EvidenceScreeningJobData> | null = null
let notificationQueue: Queue<ComplaintNotificationJobData> | null = null
let remindersQueue: Queue<ReminderJobData> | null = null
let slaQueue: Queue<Record<string, never>> | null = null

export const initQueues = async (): Promise<boolean> => {
  if (!isRedisConnected()) {
    return false
  }

  if (evidenceQueue && notificationQueue && slaQueue) {
    return true
  }

  queueConnection = createBullMQConnection()
  if (!queueConnection) {
    return false
  }

  const defaultJobOptions = {
    attempts: 3,
    backoff: { type: 'exponential' as const, delay: 1000 },
    removeOnComplete: 100,
    removeOnFail: 200,
  }

  evidenceQueue = new Queue<EvidenceScreeningJobData>(QUEUE_NAMES.EVIDENCE_SCREENING, {
    connection: queueConnection,
    defaultJobOptions,
  })
  notificationQueue = new Queue<ComplaintNotificationJobData>(QUEUE_NAMES.COMPLAINT_NOTIFICATIONS, {
    connection: queueConnection,
    defaultJobOptions,
  })
  remindersQueue = new Queue<ReminderJobData>(QUEUE_NAMES.REMINDERS, {
    connection: queueConnection,
    defaultJobOptions,
  })
  slaQueue = new Queue<Record<string, never>>(QUEUE_NAMES.WORK_ORDER_SLA, {
    connection: queueConnection,
    defaultJobOptions,
  })

  return true
}

export const getSlaQueue = (): Queue<Record<string, never>> | null => slaQueue

export const enqueueEvidenceScreening = async (evidenceId: string): Promise<void> => {
  if (evidenceQueue) {
    await evidenceQueue.add('screen-evidence', { evidenceId })
    return
  }

  // Graceful in-process fallback when Redis is unavailable
  setImmediate(() => {
    void processEvidenceScreeningJob({ evidenceId }).catch((err) => {
      // eslint-disable-next-line no-console
      console.error('[Fallback] Evidence screening error:', err)
    })
  })
}

export const enqueueComplaintNotification = async (
  data: ComplaintNotificationJobData,
): Promise<void> => {
  if (notificationQueue) {
    await notificationQueue.add('notify-complaint', data)
    return
  }

  // Graceful in-process fallback when Redis is unavailable
  setImmediate(() => {
    void processComplaintNotificationJob(data).catch((err) => {
      // eslint-disable-next-line no-console
      console.error('[Fallback] Complaint notification error:', err)
    })
  })
}

export const getRemindersQueue = (): Queue<ReminderJobData> | null => remindersQueue

export const enqueueReminderJobs = async (
  data: ReminderJobData,
): Promise<void> => {
  if (remindersQueue) {
    await remindersQueue.add('process-reminder', data)
    return
  }
  setImmediate(() => {
    void processReminderJob(data).catch((err) => {
      // eslint-disable-next-line no-console
      console.error('[Fallback] Reminder job error:', err)
    })
  })
}

export const closeQueues = async (): Promise<void> => {
  await Promise.all([
    evidenceQueue?.close(),
    notificationQueue?.close(),
    remindersQueue?.close(),
    slaQueue?.close(),
  ])
  evidenceQueue = null
  notificationQueue = null
  remindersQueue = null
  slaQueue = null

  if (queueConnection) {
    await queueConnection.quit()
    queueConnection = null
  }
}
