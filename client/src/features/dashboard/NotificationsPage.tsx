import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  Bell,
  ArrowRight,
  Clock,
  CheckCircle2,
  ShieldAlert,
  ChevronRight,
  Plus,
} from 'lucide-react'
import { useComplaints } from '../complaints/hooks'
import type { ComplaintStatus } from '../complaints/types'

function getStatusPill(status: ComplaintStatus, t: any): { label: string; className: string } {
  switch (status) {
    case 'IN_PROGRESS':
    case 'ASSIGNED':
      return {
        label: t('dashboard.inProgress', 'In Progress'),
        className: 'bg-[#FCE8B2] text-[#8A5A00] dark:bg-[#4A3B18] dark:text-[#F5CF76]',
      }
    case 'RESOLVED':
    case 'CLOSED':
      return {
        label: t('dashboard.resolved', 'Resolved'),
        className: 'bg-[#DCEFD6] text-[#1D5E3A] dark:bg-[#1E3B2B] dark:text-[#8EE0A8]',
      }
    case 'PENDING':
    case 'ACKNOWLEDGED':
      return {
        label: t('dashboard.awaitingVerification', 'Awaiting Verification'),
        className: 'bg-[#DCEBFB] text-[#1E568E] dark:bg-[#1E334A] dark:text-[#8BC3F8]',
      }
    case 'REJECTED':
      return {
        label: t('evidence.rejected', 'Rejected'),
        className: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
      }
    default:
      return {
        label: status,
        className: 'bg-cd-soft-sage text-cd-text',
      }
  }
}

export const NotificationsPage: React.FC = () => {
  const { t } = useTranslation()
  const { data, isLoading, error } = useComplaints({ page: 1, limit: 25 })

  const complaints = data?.complaints ?? []
  const activeUpdates = useMemo(
    () =>
      complaints.filter(
        (c) => c.status === 'IN_PROGRESS' || c.status === 'ACKNOWLEDGED' || c.status === 'ASSIGNED',
      ),
    [complaints],
  )

  const stats = useMemo(() => {
    const inProgress = complaints.filter(
      (c) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED',
    ).length
    const awaiting = complaints.filter(
      (c) => c.status === 'PENDING' || c.status === 'ACKNOWLEDGED',
    ).length
    const resolved = complaints.filter(
      (c) => c.status === 'RESOLVED' || c.status === 'CLOSED',
    ).length
    return {
      active: activeUpdates.length,
      inProgress,
      awaiting,
      resolved,
    }
  }, [complaints, activeUpdates.length])

  return (
    <div className="space-y-6">
      {/* Dashboard-Aligned Hero Header */}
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
              Activity Feed
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              {t('dashboard.activityFeed', 'Activity Feed')}
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              {t('dashboard.recentActivity', 'Recent Activity')}
            </p>
          </div>

          <div className="shrink-0 relative z-20">
            <Link
              to="/complaints/new"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#143D2B] hover:bg-[#1B523A] dark:bg-[#8DBB3F] dark:hover:bg-[#9CC94D] text-white dark:text-[#141C17] font-bold text-sm sm:text-base shadow-md transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>{t('dashboard.fileNewComplaint', 'File a New Complaint')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Four Stat Cards */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#143D2B] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                {stats.active}
              </div>
              <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                {t('dashboard.activeUpdates', 'Active Updates')}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#E5A93C] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                {stats.inProgress}
              </div>
              <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                {t('dashboard.awakeningVerificationShort', 'In Progress')}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#D25A34] text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                {stats.awaiting}
              </div>
              <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                Awaiting Verification
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#1E5E3E] text-white flex items-center justify-center shrink-0 shadow-sm">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                {stats.resolved}
              </div>
              <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                Resolved
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Feed */}
      <section className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-5 sm:p-6 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-cd-text">Recent Activity</h2>
          <Link
            to="/complaints"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#143D2B] dark:text-cd-lime hover:underline"
          >
            <span>View All Complaints</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-10 text-center text-sm text-cd-text-muted">Loading updates...</div>
        ) : error ? (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 text-sm text-red-700 dark:text-red-300">
            Could not load complaint updates. Please refresh and try again.
          </div>
        ) : activeUpdates.length === 0 ? (
          <div className="rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/60 py-10 px-4 text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-full bg-[#E8EEDF] dark:bg-cd-elevated flex items-center justify-center text-[#143D2B] dark:text-cd-lime">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-cd-text">You&apos;re all caught up</h3>
            <p className="text-sm text-cd-text-muted max-w-md mx-auto">
              New status changes, field assignments, and verification updates on your complaints will appear here.
            </p>
            <Link
              to="/complaints"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#143D2B] text-white text-xs font-bold hover:bg-[#1B523A] transition"
            >
              <span>Browse Complaints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#E3E6D8] dark:divide-cd-border">
            {activeUpdates.map((c) => {
              const pill = getStatusPill(c.status, t)
              return (
                <Link
                  key={c.id}
                  to={`/complaints/${c.id}`}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 hover:bg-[#F6F5EC] dark:hover:bg-cd-bg-secondary/50 -mx-2 px-2 rounded-xl transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#E8EEDF] dark:bg-cd-elevated flex items-center justify-center text-[#143D2B] dark:text-cd-lime shrink-0">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-cd-text truncate">{c.description}</p>
                      <p className="text-xs text-cd-text-muted truncate">
                        #{c.id.slice(0, 8)} •{' '}
                        {c.updatedAt
                          ? `Updated ${new Date(c.updatedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}`
                          : 'Active complaint'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${pill.className}`}>
                      {pill.label}
                    </span>
                    <ChevronRight className="w-4 h-4 text-cd-text-muted" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default NotificationsPage
