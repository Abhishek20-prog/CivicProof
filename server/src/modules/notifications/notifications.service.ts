import mongoose, { Types } from 'mongoose'
import { Notification, INotification } from './notifications.model'
import { User } from '../users/user.model'
import { AppError } from '../../middleware/error.middleware'
import {
  Notification as NotificationType,
  NotificationFilters,
  PaginatedNotifications,
} from './notifications.types'
import { env } from '../../config/environment'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

export class NotificationService {
  async createNotification(
    recipient: string,
    type: NotificationType['type'],
    title: string,
    body: string,
    channel: NotificationType['channel'],
    opts?: { complaintId?: string | null; workOrderId?: string | null; dedupKey?: string | null },
  ): Promise<INotification> {
    const user = await User.findById(recipient)
    if (!user) {
      throw new AppError('Recipient user not found', 404)
    }

    // Email/SMS channels are best-effort: allowed even when unconfigured
    // (delivery is skipped gracefully in the sender utilities).

    const dedupKey = opts?.dedupKey ?? `${recipient}:${type}:${Date.now()}`

    let notification: INotification | null = null
    try {
      notification = await Notification.create({
        recipient: new Types.ObjectId(recipient),
        type,
        title,
        body,
        channel,
        read: false,
        dedupKey,
        complaint: opts?.complaintId ? new Types.ObjectId(opts.complaintId) : undefined,
        workOrder: opts?.workOrderId ? new Types.ObjectId(opts.workOrderId) : undefined,
      })
    } catch (error: any) {
      // Duplicate dedupKey -> idempotent: existing notification already delivered
      if (error?.code === 11000) {
        const existing = await Notification.findOne({ dedupKey }).lean()
        if (existing) {
          return existing as unknown as INotification
        }
      }
      throw error
    }

    // Attempt best-effort delivery for email/SMS channels
    if (channel === 'EMAIL') {
      void sendEmailNotification(user.email ?? '', title, body).catch((err) => {
        void console.error('[Email] delivery failed:', err)
      })
    } else if (channel === 'SMS') {
      void sendSmsNotification(user.profile?.phoneNumber ?? '', body).catch((err) => {
        void console.error('[SMS] delivery failed:', err)
      })
    }

    return notification
  }

  async getNotifications(
    recipientId: string,
    filters: NotificationFilters,
  ): Promise<PaginatedNotifications> {
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = { recipient: new Types.ObjectId(recipientId) }
    if (filters.read !== undefined) {
      query.read = filters.read
    }

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(query),
    ])

    const unreadCount = await Notification.countDocuments({
      recipient: new Types.ObjectId(recipientId),
      read: false,
    })

    return {
      notifications: notifications as unknown as NotificationType[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      unreadCount,
    }
  }

  async markRead(id: string, recipientId: string): Promise<boolean> {
    const notification = await Notification.findOneAndUpdate(
      { _id: new Types.ObjectId(id), recipient: new Types.ObjectId(recipientId) },
      { read: true },
      { new: true },
    )
    return !!notification
  }

  async markAllRead(recipientId: string): Promise<number> {
    const result = await Notification.updateMany(
      { recipient: new Types.ObjectId(recipientId), read: false },
      { read: true },
    )
    return result.modifiedCount ?? 0
  }

  async deleteNotification(id: string, recipientId: string): Promise<boolean> {
    const result = await Notification.findOneAndDelete({
      _id: new Types.ObjectId(id),
      recipient: new Types.ObjectId(recipientId),
    })
    return !!result
  }

  async reminderStats(): Promise<{
    total: number
    pending: number
    overdue: number
  }> {
    const total = await Notification.countDocuments()
    const pending = await Notification.countDocuments({
      type: { $in: ['REMINDER_10H', 'REMINDER_16H', 'REMINDER_21H', 'REMINDER_24H', 'REMINDER_29H'] },
      read: false,
    })
    const overdue = await Notification.countDocuments({
      type: { $in: ['WORK_ORDER_OVERDUE'] },
      read: false,
    })
    return { total, pending, overdue }
  }
}

export const notificationService = new NotificationService()

// --- Email/SMS sender utilities (graceful no-op when unconfigured) ---

const isEmailConfigured = Boolean(
  env.smtpHost && env.smtpUser && env.smtpPass && env.smtpFrom,
)
const isSmsConfigured = Boolean(env.twilioAccountSid && env.twilioAuthToken && env.twilioFrom)

export const envEmailConfigured = isEmailConfigured
export const envSmsConfigured = isSmsConfigured

async function sendEmailNotification(to: string, subject: string, body: string): Promise<void> {
  if (!isEmailConfigured) {
    // eslint-disable-next-line no-console
    console.info('[Email] skipped (SMTP not configured):', subject)
    return
  }
  try {
    const nodemailer: any = await import('nodemailer' as any)
    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: Number(env.smtpPort ?? 587),
      secure: env.smtpSecure === 'true',
      auth: { user: env.smtpUser, pass: env.smtpPass },
    })
    await transporter.sendMail({
      from: env.smtpFrom,
      to,
      subject,
      text: body,
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[Email] send error:', error)
    throw error
  }
}

async function sendSmsNotification(to: string, body: string): Promise<void> {
  if (!isSmsConfigured) {
    // eslint-disable-next-line no-console
    console.info('[SMS] skipped (Twilio not configured):', body.slice(0, 60))
    return
  }
  try {
    const twilio: any = await import('twilio' as any)
    const client = twilio.default(env.twilioAccountSid, env.twilioAuthToken)
    await client.messages.create({ body, from: env.twilioFrom, to })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[SMS] send error:', error)
    throw error
  }
}

// Expose so controllers can read config state without importing the service
export const isEmailConfiguredGetter = () => isEmailConfigured
export const isSmsConfiguredGetter = () => isSmsConfigured