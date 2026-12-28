import React from 'react'
import { Link } from 'react-router-dom'
import { User as UserIcon, Mail, ShieldCheck, ArrowRight, FileText, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../stores/auth'
import { useComplaints } from '../complaints/hooks'

function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.split('@')[0] || 'CP'
  const parts = source.split(/[\s._-]+/).filter(Boolean)
  if (parts.length === 0) return 'CP'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export const ProfilePage: React.FC = () => {
  const { t } = useTranslation()
  const { user } = useAuthStore()
  const { data: complaintsData } = useComplaints({ page: 1, limit: 50 })

  const displayName = user?.profile?.displayName?.trim() || t('common.citizen', 'Citizen')
  const initials = getInitials(user?.profile?.displayName, user?.email)
  const totalComplaints = complaintsData?.total ?? complaintsData?.complaints?.length ?? 0

  return (
    <div className="space-y-6">
      {/* Dashboard-Aligned Hero Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F6F5EC] via-[#F7EFE0] to-[#F3D8BE] dark:from-[#141C17] dark:via-[#1D2A21] dark:to-[#28362B] px-5 sm:px-8 pt-7 pb-8 min-h-[190px] flex items-center">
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

        <div className="relative z-10 flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#143D2B] dark:bg-[#23573E] text-white flex items-center justify-center text-xl sm:text-2xl font-extrabold shadow-md shrink-0">
            {initials}
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cd-text">
              {displayName}
            </h1>
            <p className="text-sm text-cd-text-muted font-medium">
              {user?.email || t('profile.citizenPortal', 'CivicProof Citizen Portal')}
            </p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EEDF] dark:bg-[#233228] text-[#143D2B] dark:text-[#B9D780] text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {user?.role || 'CITIZEN'} • {user?.accountStatus || 'ACTIVE'}
            </span>
          </div>
        </div>
      </section>

      {/* Account Details & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-6 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-5">
          <h2 className="text-base font-bold text-cd-text">{t('profile.accountInfo', 'Account Information')}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-[#E3E6D8] dark:border-cd-border p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#143D2B] text-white flex items-center justify-center shrink-0">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-cd-text-muted">{t('profile.fullName', 'Full Name')}</p>
                <p className="text-sm font-bold text-cd-text truncate">{displayName}</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-[#E3E6D8] dark:border-cd-border p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#1E5E3E] text-white flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-cd-text-muted">{t('profile.emailAddress', 'Email Address')}</p>
                <p className="text-sm font-bold text-cd-text truncate">{user?.email || t('profile.notAvailable', 'Not available')}</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-[#E3E6D8] dark:border-cd-border p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#E5A93C] text-white flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-cd-text-muted">{t('profile.submittedComplaints', 'Submitted Complaints')}</p>
                <p className="text-sm font-bold text-cd-text tabular-nums">{totalComplaints}</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-[#E3E6D8] dark:border-cd-border p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#D25A34] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-cd-text-muted">{t('profile.portalRole', 'Portal Role')}</p>
                <p className="text-sm font-bold text-cd-text">{user?.role || 'CITIZEN'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-6 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-3">
          <h2 className="text-base font-bold text-cd-text">{t('profile.accountShortcuts', 'Account Shortcuts')}</h2>
          <Link
            to="/complaints"
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#143D2B] text-white font-bold text-sm hover:bg-[#1B523A] transition"
          >
            <span>{t('profile.viewMyComplaints', 'View My Complaints')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/settings"
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-[#E3E6D8] dark:border-cd-border text-sm font-semibold text-cd-text hover:bg-[#E8EEDF] dark:hover:bg-cd-soft-sage transition"
          >
            <span className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-cd-text-muted" />
              <span>{t('profile.themePreferences', 'Theme & Preferences')}</span>
            </span>
            <ArrowRight className="w-4 h-4 text-cd-text-muted" />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
