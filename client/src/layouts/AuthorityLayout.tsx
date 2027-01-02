import React, { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  LogOut,
  Menu,
  X,
  Building,
  Building2,
  ShieldCheck,
  ChevronDown,
  User as UserIcon,
  Settings,
  Globe,
  Trophy,
  ClipboardList,
} from 'lucide-react'
import { useAuthStore } from '../stores/auth'
import type { UserRole } from '../stores/auth'
import { BrandLogo, ThemeToggleCompact } from '../components'

const NAV_ITEMS = [
  { to: '/authority', label: 'nav.authority', fallback: 'Authority', icon: Building },
  { to: '/departments', label: 'nav.departments', fallback: 'Departments', icon: Building2 },
  { to: '/civiccred', label: 'nav.civCred', fallback: 'CivicCred', icon: Trophy },
  { to: '/surveys', label: 'nav.surveys', fallback: 'Surveys', icon: ClipboardList },
  { to: '/profile', label: 'nav.profile', fallback: 'Profile', icon: UserIcon },
  { to: '/settings', label: 'nav.settings', fallback: 'Settings', icon: Settings },
]

function getUserDisplayName(email?: string | null, displayName?: string | null): string {
  if (displayName && displayName.trim()) return displayName.trim()
  if (!email) return 'Authority'
  const local = email.split('@')[0] || 'Authority'
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ')
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'AU'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export const AuthorityLayout: React.FC = () => {
  const { t, i18n } = useTranslation(['nav', 'common', 'auth'])
  const currentLang = i18n.language?.startsWith('hi') ? 'hi' : 'en'
  const toggleLanguage = () => { const n = currentLang === 'en' ? 'hi' : 'en'; void i18n.changeLanguage(n); if (typeof document !== 'undefined') document.documentElement.lang = n }
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const handleLogout = () => {
    setSidebarOpen(false)
    setUserMenuOpen(false)
    logout()
    navigate('/')
  }

  const roleLabel: Record<UserRole, string> = {
    CITIZEN: 'Citizen',
    FIELD_WORKER: 'Field Worker',
    SUPERVISOR: 'Supervisor',
    AUTHORITY: 'Authority',
    HIGHER_AUTHORITY: 'Higher Authority',
    PUBLIC_VISITOR: 'Public Visitor',
  }

  const displayName = getUserDisplayName(user?.email, user?.profile?.displayName)
  const initials = getInitials(displayName)
  const portalTitle = user ? `${roleLabel[user.role] || user.role} Portal` : 'Authority Portal'

  return (
    <div className="min-h-screen bg-cd-bg text-cd-text md:flex transition-colors duration-200">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Warm Cream / Deep Forest Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-cd-sidebar text-cd-text border-r border-[#E3E6D8] dark:border-cd-border flex flex-col justify-between transform transition-transform duration-300 ease-out md:translate-x-0 md:sticky md:top-0 md:h-screen md:shrink-0 overflow-hidden ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="relative z-10 flex flex-col">
          <div className="flex items-center justify-between h-20 px-6">
            <Link
              to="/authority"
              className="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-lime rounded-lg"
            >
              <BrandLogo imgClassName="h-9" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="md:hidden p-2 rounded-lg text-cd-text-muted hover:text-cd-text hover:bg-cd-sidebar-hover transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="px-4 pt-2 space-y-1.5" aria-label="Authority Navigation">
            <div className="px-3 py-2 text-[11px] font-bold text-cd-text-muted uppercase tracking-[0.14em]">
              {t('nav.adminNavigation')}
            </div>

            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname.startsWith(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`group relative flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-lime ${
                    isActive
                      ? 'bg-[#E3EAD8] dark:bg-[#27382C] text-[#143D2B] dark:text-[#EDF1E8] font-bold shadow-sm'
                      : 'text-cd-text-muted font-medium hover:bg-[#EDF1E6] dark:hover:bg-cd-sidebar-hover/70 hover:text-cd-text'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                      isActive ? 'text-[#143D2B] dark:text-cd-lime' : 'text-cd-text-muted'
                    }`}
                  />
                  <span>{t(item.label, item.fallback)}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Bottom India Gate Artwork + Logout */}
        <div className="relative mt-auto pt-36 pb-4 px-4">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-60 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#5C7A52]/40 via-[#B9C9A6]/20 to-transparent dark:from-[#0C120E]/80 dark:via-[#1E2E23]/40 dark:to-transparent" />
            <img
              src="/images/sidebar-india-gate.png"
              alt=""
              className="absolute bottom-14 left-1/2 -translate-x-1/2 w-44 max-w-none h-auto object-contain opacity-25 dark:opacity-15"
            />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="relative z-20 w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-[#143D2B] dark:text-cd-beige rounded-xl bg-white/40 dark:bg-white/5 hover:bg-white/75 dark:hover:bg-cd-sidebar-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-lime"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>{t('auth.signOut', 'Logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-cd-bg/85 backdrop-blur-md">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8 gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="md:hidden p-2 rounded-xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border text-cd-text hover:bg-cd-soft-sage transition"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cd-surface border border-[#E3E6D8] dark:border-cd-border text-xs sm:text-sm font-semibold text-cd-text shadow-[0_2px_8px_rgba(20,61,43,0.04)]">
                <ShieldCheck className="h-3.5 w-3.5 text-cd-primary-sage" />
                <span>{portalTitle}</span>
                <ChevronDown className="h-3.5 w-3.5 text-cd-text-muted opacity-60" />
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
<button type="button" onClick={toggleLanguage} aria-label={currentLang === 'en' ? 'Switch language to Hindi' : 'Switch language to English'} title={currentLang === 'en' ? 'हिन्दी में देखें' : 'View in English'} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border text-cd-text hover:bg-cd-soft-sage transition text-xs font-semibold"><Globe className="h-3.5 w-3.5 text-cd-primary-sage" /><span>{currentLang === 'en' ? 'EN / हिं' : 'हिं / EN'}</span></button>

                            <ThemeToggleCompact />

              <div className="hidden sm:block h-5 w-px bg-cd-border" />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-cd-surface/70 transition"
                >
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#143D2B] dark:bg-[#23573E] text-white text-xs font-bold shadow-sm">
                    {initials}
                  </span>
                  <span className="hidden sm:inline text-sm font-semibold text-cd-text max-w-[180px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-cd-text-muted hidden sm:inline" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border shadow-lg py-1.5 z-30">
                    {user?.email && (
                      <div className="px-4 py-2 border-b border-[#E3E6D8] dark:border-cd-border text-xs text-cd-text-muted truncate">
                        {user.email}
                      </div>
                    )}
                    <Link
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-cd-text hover:bg-cd-bg-secondary"
                    >
                      Profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-cd-text hover:bg-cd-bg-secondary"
                    >
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-cd-bg-secondary"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-2">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default AuthorityLayout
