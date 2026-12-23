import React from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LogOut, Menu, X, FileText, Mail, ChevronRight, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '../stores/auth'
import type { UserRole } from '../stores/auth'
import { BrandLogo, ThemeToggleCompact } from '../components'

const NAV_ITEMS = [
  { to: '/complaints', label: 'nav.complaints', icon: FileText },
  { to: '/evidence', label: 'nav.evidence', icon: Mail },
]

export const CitizenLayout: React.FC = () => {
  const { t } = useTranslation(['nav', 'common', 'auth'])
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

  const handleLogout = () => {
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

  const currentSectionLabel = location.pathname.startsWith('/evidence')
    ? t('nav.evidence')
    : location.pathname.startsWith('/complaints/new')
      ? 'Submit Complaint'
      : t('nav.complaints')

  return (
    <div className="min-h-screen bg-cd-bg text-cd-text md:flex transition-colors duration-200">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-cd-sidebar/60 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Deep Civic Green Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-cd-sidebar text-cd-beige flex flex-col justify-between transform transition-transform duration-300 ease-out md:translate-x-0 md:sticky md:top-0 md:h-screen md:shrink-0 overflow-hidden ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="relative z-10">
          {/* Logo Header */}
          <div className="flex items-center justify-between h-20 px-6">
            <Link to="/" className="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-lime rounded-lg">
              <BrandLogo
                imgClassName="h-10 [filter:drop-shadow(0_0_2px_rgba(245,243,233,0.92))_brightness(1.3)]"
              />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="md:hidden p-2 rounded-lg text-cd-beige/70 hover:text-cd-beige hover:bg-cd-sidebar-hover transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="px-4 pt-2 space-y-1.5" aria-label="Citizen Navigation">
            <div className="px-3 py-2 text-[11px] font-bold text-cd-soft-sage/65 uppercase tracking-[0.16em]">
              {t('nav.navigation')}
            </div>

            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname.startsWith(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`group relative flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-lime ${
                    isActive
                      ? 'bg-cd-lime text-cd-deep-green shadow-md'
                      : 'text-cd-beige/85 hover:bg-cd-sidebar-hover hover:text-cd-beige'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                      isActive ? 'text-cd-deep-green' : 'text-cd-soft-sage'
                    }`}
                  />
                  <span>{t(item.label)}</span>
                </Link>
              )
            })}

            {/* Account Section */}
            <div className="pt-6">
              <div className="px-3 py-2 text-[11px] font-bold text-cd-soft-sage/65 uppercase tracking-[0.16em] border-t border-white/10 pt-5">
                {t('nav.account')}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-cd-beige/85 rounded-xl hover:bg-cd-sidebar-hover/80 hover:text-cd-orange transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-lime"
              >
                <LogOut className="h-4 w-4 shrink-0 text-cd-soft-sage/80" />
                <span>{t('auth.signOut')}</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Subtle Civic Silhouette Footer Decoration */}
        <div aria-hidden="true" className="relative mt-auto pt-8 pointer-events-none select-none opacity-25">
          <svg
            viewBox="0 0 256 96"
            fill="none"
            className="w-full h-24 text-cd-soft-sage"
            preserveAspectRatio="xMidYMax slice"
          >
            <path
              d="M0 96V76H24V58H36V44H44V58H56V76H76V40L92 26L108 40V76H122V52H144V76H164V34H172V20H180V34H188V76H212V56H236V76H256V96H0Z"
              fill="currentColor"
            />
            <path
              d="M0 96C52 80 104 80 156 96H0Z"
              fill="rgb(var(--cd-lime))"
              fillOpacity="0.45"
            />
          </svg>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Warm Ivory / Dark Topbar */}
        <header className="sticky top-0 z-20 bg-cd-bg/90 backdrop-blur-md supports-[backdrop-filter]:bg-cd-bg/80">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8 gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="md:hidden p-2 rounded-xl bg-cd-surface text-cd-text hover:bg-cd-soft-sage transition"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-1.5 text-sm truncate">
                <span className="font-bold text-cd-text tracking-tight">
                  {t('nav.dashboard')}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-cd-text-muted shrink-0 hidden sm:inline" />
                <span className="text-cd-text-muted font-medium truncate hidden sm:inline">
                  {currentSectionLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <ThemeToggleCompact />

              {user?.email && (
                <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cd-surface text-xs font-semibold text-cd-text shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-cd-lime ring-2 ring-cd-sidebar/20 dark:ring-cd-lime/25" />
                  <span className="max-w-[180px] truncate">{user.email}</span>
                </div>
              )}

              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cd-soft-sage text-cd-sidebar dark:bg-cd-elevated dark:text-cd-lime text-xs font-bold">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>{user ? roleLabel[user.role] || user.role : 'Citizen'}</span>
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

export default CitizenLayout
