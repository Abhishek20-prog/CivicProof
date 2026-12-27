import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, ShieldCheck, CheckCircle2, Lock } from 'lucide-react'
import { useAuthStore } from '../../stores/auth'
import { getFirebaseAuth, isFirebaseConfigured } from '../../lib/firebase'
import { buildApiUrl } from '../../lib/apiClient'
import { BrandLogo } from '../../components'

interface LoginPageProps {
  onLoginSuccess?: () => void
  isModal?: boolean
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, isModal }) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [resetNotice, setResetNotice] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)

    try {
      const firebaseAuth = getFirebaseAuth()
      if (!firebaseAuth || !isFirebaseConfigured()) {
        throw new Error(
          'Firebase is not configured. Please set VITE_FIREBASE_* environment variables.',
        )
      }

      const userCredential = await signInWithEmailAndPassword(
        firebaseAuth,
        email,
        password,
      )
      const idToken = await userCredential.user.getIdToken()

      const res = await fetch(buildApiUrl('/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || body.message || 'Login failed')
      }

      const data = await res.json()
      const user = data.data as {
        id: string
        firebaseUid: string
        email: string
        role: string
        accountStatus: string
        profile?: { displayName?: string; phoneNumber?: string; photoURL?: string }
      }

      setAuth(idToken, {
        id: user.id,
        firebaseUid: user.firebaseUid,
        email: user.email,
        role: user.role as
          | 'CITIZEN'
          | 'FIELD_WORKER'
          | 'SUPERVISOR'
          | 'AUTHORITY'
          | 'HIGHER_AUTHORITY'
          | 'PUBLIC_VISITOR',
        accountStatus: user.accountStatus as 'ACTIVE' | 'SUSPENDED' | 'PENDING',
        verificationStatus: 'NONE',
        requestedRole: null,
        profile: user.profile,
      })

      if (onLoginSuccess) {
        onLoginSuccess()
      }

      const role = user.role
      if (role === 'HIGHER_AUTHORITY' || role === 'AUTHORITY') {
        navigate('/authority')
      } else if (role === 'FIELD_WORKER' || role === 'SUPERVISOR') {
        navigate('/work-orders')
      } else {
        navigate('/dashboard')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to sign in')
    } finally {
      setLoading(false)
    }
  }

  const formContent = (
    <div className="w-full space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-sm">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-foreground/80 mb-1.5">
            {t('common.email')}
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
            placeholder="name@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-foreground/80 mb-1.5">
            {t('common.password')}
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 pr-11 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between py-1">
          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 text-primary focus:ring-primary/50 border-border rounded"
            />
            <span>{t('common.rememberMe')}</span>
          </label>
          <button
            type="button"
            onClick={() => setResetNotice((prev) => !prev)}
            className="text-sm font-semibold text-primary hover:underline"
          >
            {t('common.forgotPassword')}
          </button>
        </div>

        {resetNotice && (
          <div className="p-3 rounded-xl bg-olive-100/80 border border-border text-xs text-foreground">
            Password resets are handled via your Firebase account administrator or email recovery link.
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-all"
        >
          {loading ? t('common.loading') : t('auth.signIn')}
        </button>

        {!isFirebaseConfigured() && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
            {t('common.firebaseNotConfigured')}
          </div>
        )}
      </form>
    </div>
  )

  if (isModal) return formContent

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-olive-50 via-background to-olive-100/60">
      <div className="max-w-4xl w-full bg-card rounded-3xl shadow-xl border border-border overflow-hidden grid md:grid-cols-5">
        {/* Left Informational Showcase */}
        <div className="md:col-span-2 bg-olive-100/70 p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-border">
          <div className="space-y-6">
            <BrandLogo imgClassName="h-11" />
            <div>
              <h2 className="text-xl font-bold text-foreground">
                {t('auth.welcomeBack')}
              </h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                Access your CivicProof workspace to report issues, supervise field teams, or manage departmental SLAs.
              </p>
            </div>
            <ul className="space-y-3 text-sm text-foreground/85">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Citizen, Authority & Supervisor dashboards</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Tamper-evident resolution & evidence audit trail</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Protected by Firebase token verification</span>
              </li>
            </ul>
          </div>
          <p className="text-xs text-muted-foreground mt-8">
            Need a new account? Switch to{' '}
            <Link to="/register" className="font-bold text-primary hover:underline">
              {t('auth.register')}
            </Link>
            .
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-3 p-8 sm:p-10">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">{t('auth.signIn')}</h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              {t('auth.signInToAccount')}
            </p>
          </div>

          {formContent}

          <div className="mt-7 text-center">
            <p className="text-sm text-muted-foreground">
              {t('auth.dontHaveAccount')}{' '}
              <Link to="/register" className="font-bold text-primary hover:underline">
                {t('auth.signUp')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
