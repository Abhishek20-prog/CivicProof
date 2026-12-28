import React from 'react'
import { Link } from 'react-router-dom'
import { Settings as SettingsIcon, Sun, Globe, ShieldCheck, ArrowRight, Bell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ThemeToggleCompact } from '../../components'

export const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation()
  const currentLang = i18n.language?.startsWith('hi') ? 'hi' : 'en'

  const toggleLanguage = () => {
    const next = currentLang === 'en' ? 'hi' : 'en'
    void i18n.changeLanguage(next)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next
    }
  }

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

        <div className="relative z-10 space-y-2.5 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#E8EEDF] dark:bg-[#233228] px-3 py-1 text-xs font-bold text-[#143D2B] dark:text-[#B9D780]">
            <SettingsIcon className="h-3.5 w-3.5" />
            {t('settings.preferences', 'Preferences')}
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
            {t('settings.title', 'Settings')}
          </h1>
          <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
            {t('settings.subtitle', 'Customize your CivicProof theme, language, and portal preferences.')}
          </p>
        </div>
      </section>

      {/* Settings Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-5 sm:p-6 shadow-[0_2px_10px_rgba(20,61,43,0.04)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#143D2B] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-cd-text">{t('settings.themeAppearance', 'Theme Appearance')}</p>
              <p className="text-xs text-cd-text-muted">
                {t('settings.themeDesc', 'Switch between warm cream light mode and dark forest mode.')}
              </p>
            </div>
          </div>
          <ThemeToggleCompact />
        </div>

        <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-5 sm:p-6 shadow-[0_2px_10px_rgba(20,61,43,0.04)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#1E5E3E] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-cd-text">Display Language</p>
              <p className="text-xs text-cd-text-muted">
                Currently set to {currentLang === 'hi' ? 'Hindi (हिन्दी)' : 'English'}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleLanguage}
            className="px-4 py-2 rounded-xl bg-[#F6F5EC] dark:bg-cd-elevated border border-[#E3E6D8] dark:border-cd-border text-xs font-bold text-cd-text hover:bg-[#E8EEDF] dark:hover:bg-cd-soft-sage transition shrink-0"
          >
            {currentLang === 'hi' ? 'Switch to EN' : 'Switch to HI'}
          </button>
        </div>

        <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-5 sm:p-6 shadow-[0_2px_10px_rgba(20,61,43,0.04)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#E5A93C] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-cd-text">Complaint Updates</p>
              <p className="text-xs text-cd-text-muted">
                View active status updates and authority responses.
              </p>
            </div>
          </div>
          <Link
            to="/notifications"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F6F5EC] dark:bg-cd-elevated border border-[#E3E6D8] dark:border-cd-border text-xs font-bold text-cd-text hover:bg-[#E8EEDF] dark:hover:bg-cd-soft-sage transition shrink-0"
          >
            <span>Open</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-5 sm:p-6 shadow-[0_2px_10px_rgba(20,61,43,0.04)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#D25A34] text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-cd-text">Account &amp; Role</p>
              <p className="text-xs text-cd-text-muted">
                Inspect your verified CivicProof account details.
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#143D2B] text-white text-xs font-bold hover:bg-[#1B523A] transition shrink-0"
          >
            <span>Profile</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
