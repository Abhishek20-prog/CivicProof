import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  Bell,
  ArrowRight,
  CheckCircle2,
  Trash2,
  MailOpen,
} from 'lucide-react'
import {
  useNotifications,
  useMarkRead,
  useMarkAllRead,
  useDeleteNotification,
} from '../notifications/hooks'
import type { Notification } from '../notifications/types'

export const NotificationsPage: React.FC = () => {
  const { t } = useTranslation()
  const { data, isLoading, error } = useNotifications({ page: 1, limit: 50 })
  const markRead = useMarkRead()
  const markAllRead = useMarkAllRead()
  const deleteNotification = useDeleteNotification()

  const notifications = data?.notifications ?? []
  const unreadCount = data?.unreadCount ?? 0
  const hasUnread = unreadCount > 0

  const handleMarkRead = (id: string) => {
    markRead.mutate(id)
  }

  const handleMarkAllRead = () => {
    markAllRead.mutate()
  }

  const handleDelete = (id: string) => {
    deleteNotification.mutate(id)
  }

  const formatDate = (iso?: string) => {
    if (!iso) return ''
    try {
      return new Date(iso).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  const typeLabel = (n: Notification) =>
    t(`notifications.type.${n.type}`, n.type.replace(/_/g, ' '))

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F6F5EC] via-[#F7EFE0] to-[#F3D8BE] dark:from-[#141C17] dark:via-[#1D2A21] dark:to-[#28362B] px-5 sm:px-8 pt-7 pb-8 min-h-[195px] flex items-center">
        <div
          aria-hidden="true"
          className="hidden md:block absolute right-0 top-2 bottom-0 w-[40%] pointer-events-none select-none overflow-hidden"
        >
          <img
            src="/images/hero-india-gate.png"
            alt=""
            className="w-full h-full object-contain object-bottom opacity-90 dark:opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F6F5EC] via-[#F6F5EC]/40 to-transparent dark:from-[#141C17] dark:via-[#141C17]/60" />
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#F6F5EC] dark:from-[#141C17] to-transparent" />
        </div>

        <div className="relative z-10 w-full flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8EEDF] dark:bg-[#233228] px-3 py-1 text-xs font-bold text-[#143D2B] dark:text-[#B9D780]">
              <Bell className="h-3.5 w-3.5" />
              {t('nav.notifications', 'Notifications')}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              {t('notifications.title', 'Notifications')}
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              {t('notifications.empty.heading', 'Your complaint updates, field assignments and status changes will appear here.')}
            </p>
          </div>

          <div className="shrink-0 relative z-20">
            {hasUnread && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markAllRead.isPending}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#143D2B] hover:bg-[#1B523A] dark:bg-[#8DBB3F] dark:hover:bg-[#9CC94D] text-white dark:text-[#141C17] font-bold text-sm sm:text-base shadow-md transition-all disabled:opacity-60"
              >
                <MailOpen className="h-4 w-4" />
                <span>{t('notifications.markAllRead', 'Mark all as read')}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Unread count badge */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-cd-soft-sage/70 dark:bg-cd-surface px-4 py-2 text-sm font-bold text-cd-text">
          <Bell className="h-4 w-4 text-[#143D2B] dark:text-cd-lime" />
          <span>{t('notifications.unreadCount', 'Unread notifications')}:</span>
          <span className="tabular-nums">{unreadCount}</span>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="bg-cd-surface rounded-2xl p-10 text-center shadow-sm space-y-3">
          <div className="mx-auto h-8 w-8 rounded-full border-2 border-cd-soft-sage border-t-cd-sidebar dark:border-t-cd-lime animate-spin" />
          <p className="text-sm font-medium text-cd-text-muted">
            {t('notifications.loading', 'Loading notifications...')}
          </p>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 text-red-700 dark:text-red-300 rounded-2xl p-5 text-sm font-medium">
          {t('notifications.error', 'Could not load notifications. Please refresh.')}
        </div>
      ) : notifications.length === 0 ? (
        <section
          aria-label="Empty notifications state"
          className="relative bg-cd-soft-sage/75 dark:bg-cd-surface rounded-3xl px-6 py-12 sm:py-14 text-center shadow-sm overflow-hidden"
        >
          {/* Decorative Corner Accents */}
          <div
            aria-hidden="true"
            className="absolute -top-12 -left-12 w-36 h-36 rounded-full bg-cd-lime/25 pointer-events-none"
          />
          <div className="relative z-10 max-w-md mx-auto space-y-5">
            {/* Custom Bell Icon */}
            <div className="mx-auto w-28 h-24 rounded-3xl bg-cd-surface flex items-center justify-center shadow-sm">
              <Bell className="w-12 h-12 text-cd-sage" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-cd-text">
                {t('notifications.empty.heading', 'No notifications yet')}
              </h2>
              <p className="text-sm text-cd-text-muted leading-relaxed">
                {t('notifications.empty.body', 'Your new complaint updates, reminders, and field assignments will appear here once they come in.')}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <Link
                to="/complaints"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#143D2B] hover:bg-[#1B523A] text-white dark:bg-[#8DBB3F] dark:text-[#141C17] dark:hover:bg-[#9CC94D] font-bold text-sm shadow-sm transition"
              >
                <span>{t('notifications.empty.browse', 'Browse Complaints')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/complaints/new"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-cd-surface hover:bg-cd-beige text-cd-text font-bold text-sm shadow-sm transition"
              >
                <span>{t('notifications.empty.fileNew', 'File a New Complaint')}</span>
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <article
              key={n.id}
              className={`rounded-2xl border p-4 sm:p-5 shadow-sm transition-all ${
                n.read
                  ? 'bg-cd-surface border-[#E3E6D8] dark:border-cd-border'
                  : 'bg-[#F6F5EC] dark:bg-cd-bg-secondary/60 border-[#C5DF78] dark:border-cd-lime/40'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E8EEDF] dark:bg-[#233228] text-[#143D2B] dark:text-[#B9D780] text-[11px] font-bold">
                      {typeLabel(n)}
                    </span>
                    {!n.read && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#C5DF78] text-[#143D2B] text-[10px] font-bold">
                        {t('notifications.unreadCount', 'Unread')}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-cd-text">
                    {n.title}
                  </h3>
                  <p className="text-sm text-cd-text-muted leading-relaxed">
                    {n.body}
                  </p>
                  <p className="text-xs text-cd-text-muted/80">
                    {formatDate(n.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      disabled={markRead.isPending}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated hover:bg-cd-soft-sage text-cd-text text-xs font-bold transition disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t('notifications.markRead', 'Mark as read')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
                    disabled={deleteNotification.isPending}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-300 text-xs font-bold transition disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t('notifications.delete', 'Delete')}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default NotificationsPage
