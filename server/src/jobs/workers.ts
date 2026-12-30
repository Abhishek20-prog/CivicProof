import { Worker } from 'bullmq'
import type { Redis as RedisClient } from 'ioredis'
import { createBullMQConnection, isRedisConnected } from '../config/redis'
import { env } from '../config/environment'
import { getSlaQueue, QUEUE_NAMES } from './queues'
import {
  processComplaintNotificationJob,
  processEvidenceScreeningJob,
  processOverdueWorkOrdersJob,
  processReminderJob,
  type ComplaintNotificationJobData,
  type EvidenceScreeningJobData,
  type ReminderJobData,
} from './handlers'

let workerConnection: RedisClient | null = null
let evidenceWorker: Worker<EvidenceScreeningJobData> | null = null
let notificationWorker: Worker<ComplaintNotificationJobData> | null = null
let remindersWorker: Worker<ReminderJobData> | null = null
let slaWorker: Worker<Record<string, never>> | null = null
let fallbackInterval: ReturnType<typeof setInterval> | null = null

const SLA_INTERVAL_MS = 5 * 60 * 1000

export const startWorkers = async (): Promise<void> => {
  if (isRedisConnected()) {
    workerConnection = createBullMQConnection()
    if (workerConnection) {
      evidenceWorker = new Worker<EvidenceScreeningJobData>(
        QUEUE_NAMES.EVIDENCE_SCREENING,
        async (job) => processEvidenceScreeningJob(job.data),
        { connection: workerConnection },
      )

      notificationWorker = new Worker<ComplaintNotificationJobData>(
        QUEUE_NAMES.COMPLAINT_NOTIFICATIONS,
        async (job) => processComplaintNotificationJob(job.data),
        { connection: workerConnection },
      )

      remindersWorker = new Worker<ReminderJobData>(
        QUEUE_NAMES.REMINDERS,
        async (job) => processReminderJob(job.data),
        { connection: workerConnection },
      )

      slaWorker = new Worker<Record<string, never>>(
        QUEUE_NAMES.WORK_ORDER_SLA,
        async () => processOverdueWorkOrdersJob(),
        { connection: workerConnection },
      )

      const slaQueue = getSlaQueue()
      if (slaQueue) {
        await slaQueue.upsertJobScheduler(
          'overdue-work-orders-sla',
          { every: SLA_INTERVAL_MS },
          { name: 'check-overdue-work-orders', data: {} },
        )
      }

      // eslint-disable-next-line no-console
      console.log('BullMQ background workers started (evidence screening, notifications, reminders, SLA)')
      return
    }
  }

  if (env.nodeEnv !== 'test' && !fallbackInterval) {
    fallbackInterval = setInterval(() => {
      void processOverdueWorkOrdersJob().catch((err) => {
        // eslint-disable-next-line no-console
        console.error('[Fallback] Overdue work order check failed:', err)
      })
    }, SLA_INTERVAL_MS)
  }
}

export const stopWorkers = async (): Promise<void> => {
  if (fallbackInterval) {
    clearInterval(fallbackInterval)
    fallbackInterval = null
  }

  await Promise.all([
    evidenceWorker?.close(),
    notificationWorker?.close(),
    remindersWorker?.close(),
    slaWorker?.close(),
  ])
  evidenceWorker = null
  notificationWorker = null
  remindersWorker = null
  slaWorker = null

  if (workerConnection) {
    await workerConnection.quit()
    workerConnection = null
  }
}
