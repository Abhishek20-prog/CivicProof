import React, { useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X, Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore, type UserRole } from '../stores/auth'
import { BrandLogo, ThemeToggleCompact } from '../components'

interface PublicLayoutProps {
  children?: React.ReactNode
}

const getDashboardPath = (role?: UserRole): string => {
  if (role === 'AUTHORITY' || role === 'HIGHER_AUTHORITY') return '/authority'
  if (role === 'SUPERVISOR' || role === 'FIELD_WORKER') return '/work-orders'
  return '/complaints'
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const { t, i18n } = useTranslation()
  const { user, logout } = useAuthStore()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  const navigate = useNavigate()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const currentLang = i18n.language?.startsWith('hi') ? 'hi' : 'en'

  const toggleLanguage = () => {
    const nextLang = currentLang === 'en' ? 'hi' : 'en'
    void i18n.changeLanguage(nextLang)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLang
    }
  }

  const handleLogout = () => {
    setMobileMenuOpen(false)
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-[#F5F4E9] dark:bg-[#18221B] text-[#304A35] dark:text-[#EEF1E7] flex flex-col">
      <nav className="bg-[#F5F4E9]/92 dark:bg-[#18221B]/92 backdrop-blur-md sticky top-0 z-50 shadow-[0_1px_0_rgba(48,74,53,0.1)] dark:shadow-[0_1px_0_rgba(238,241,231,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
            <Link to="/" className="flex items-center shrink-0">
              <BrandLogo imgClassName="h-9 sm:h-11" />
            </Link>

            {/* Desktop navigation */}
            <div className="hidden md:flex items-center gap-3">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={currentLang === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
                title={currentLang === 'en' ? 'हिन्दी में देखें' : 'View in English'}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-background-secondary hover:bg-accent text-foreground border border-border transition-colors text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Globe className="h-3.5 w-3.5 text-primary" />
                <span>{currentLang === 'en' ? 'EN / हिं' : 'हिं / EN'}</span>
              </button>

              <ThemeToggleCompact />

              {!isAuthenticated ? (
                <>
                  <Link
                    to="/login"
                    className="text-foreground/85 hover:text-foreground hover:bg-accent/60 px-3.5 py-2 rounded-xl font-semibold text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t('auth.signIn')}
                  </Link>
                  <Link
                    to="/register"
                    className="bg-primary hover:bg-primary/90 active:scale-[0.98] text-primary-foreground px-4 py-2 rounded-xl font-semibold text-sm transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t('auth.createAccount')}
                  </Link>
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <Link
                    to={getDashboardPath(user?.role)}
                    className="text-foreground/85 hover:text-foreground font-semibold text-sm"
                  >
                    {t('nav.dashboard')}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm font-medium text-foreground/75 hover:text-destructive transition"
                  >
                    <LogOut className="h-4 w-4" /> {t('auth.signOut')}
                  </button>
                </div>
              )}
            </div>

            {/* Mobile controls */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={currentLang === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
                className="inline-flex items-center gap-1 h-9 px-2.5 rounded-xl bg-background-secondary hover:bg-accent text-foreground border border-border text-xs font-semibold"
              >
                <Globe className="h-3.5 w-3.5 text-primary" />
                <span>{currentLang === 'en' ? 'हिं' : 'EN'}</span>
              </button>

              <ThemeToggleCompact />

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-background-secondary border border-border text-foreground hover:bg-accent transition"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile dropdown menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border space-y-2">
              {!isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm text-foreground hover:bg-accent transition"
                  >
                    {t('auth.signIn')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition"
                  >
                    {t('auth.createAccount')}
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to={getDashboardPath(user?.role)}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full px-4 py-2.5 rounded-xl font-semibold text-sm text-foreground hover:bg-accent transition"
                  >
                    {t('nav.dashboard')}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-foreground hover:bg-accent transition"
                  >
                    <LogOut className="h-4 w-4" /> {t('auth.signOut')}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      <main className="flex-grow">
        {children ?? <Outlet />}
      </main>
    </div>
  )
}

export default PublicLayout
