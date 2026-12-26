import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, User, Shield, ClipboardCheck, CheckCircle2 } from 'lucide-react'
import { useAuthStore } from '../../stores/auth'
import { getFirebaseAuth, isFirebaseConfigured } from '../../lib/firebase'
import { buildApiUrl } from '../../lib/apiClient'
import { BrandLogo } from '../../components'

export type RegistrationRole = 'CITIZEN' | 'AUTHORITY' | 'SUPERVISOR'

const ROLE_OPTIONS: {
  value: RegistrationRole
  label: string
  description: string
  dashboardPath: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  {
    value: 'CITIZEN',
    label: 'Citizen',
    description: 'Submit complaints, upload evidence, and track resolution.',
    dashboardPath: '/dashboard',
    icon: User,
  },
  {
    value: 'AUTHORITY',
    label: 'Authority',
    description: 'Manage departments, review cases, and oversee SLAs.',
    dashboardPath: '/authority',
    icon: Shield,
  },
  {
    value: 'SUPERVISOR',
    label: 'Supervisor',
    description: 'Coordinate work orders and field team assignments.',
    dashboardPath: '/work-orders',
    icon: ClipboardCheck,
  },
]

interface RegisterPageProps {
  onRegisterSuccess?: () => void
  isModal?: boolean
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onRegisterSuccess,
  isModal,
}) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const setAuth = useAuthStore((state) => state.setAuth)

  const [role, setRole] = useState<RegistrationRole>('CITIZEN')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.')
      setLoading(false)
      return
    }

    try {
      const firebaseAuth = getFirebaseAuth()
      if (!firebaseAuth || !isFirebaseConfigured()) {
        throw new Error(
          'Firebase is not configured. Please set VITE_FIREBASE_* environment variables.',
        )
      }

      const userCredential = await createUserWithEmailAndPassword(
        firebaseAuth,
        email,
        password,
      )
      const idToken = await userCredential.user.getIdToken()

      const res = await fetch(buildApiUrl('/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, role }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || body.message || 'Registration failed')
      }

      const data = await res.json()
      const user = data.data as {
        id: string
        firebaseUid: string
        email: string
        role: string
        accountStatus: string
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
      })

      if (onRegisterSuccess) {
        onRegisterSuccess()
      }

      if (user.role === 'AUTHORITY' || user.role === 'HIGHER_AUTHORITY') {
        navigate('/authority')
      } else if (user.role === 'SUPERVISOR' || user.role === 'FIELD_WORKER') {
        navigate('/work-orders')
      } else {
        navigate('/dashboard')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to register')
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

        {/* Role Category Checkboxes */}
        <div>
          <label className="block text-sm font-semibold text-foreground/80 mb-2">
            Account Category
          </label>
          <div className="grid grid-cols-1 gap-2.5">
            {ROLE_OPTIONS.map((option) => {
              const Icon = option.icon
              const checked = role === option.value
              return (
                <label
                  key={option.value}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    checked
                      ? 'border-primary bg-olive-100/80 shadow-sm'
                      : 'border-border bg-background hover:bg-muted/60'
                  }`}
                >
                  <input
                    type="checkbox"
                    name="role"
                    value={option.value}
                    checked={checked}
                    onChange={() => setRole(option.value)}
                    className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Icon className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-sm font-bold text-foreground">
                        {option.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {option.description}
                    </p>
                  </div>
                </label>
              )
            })}
          </div>
        </div>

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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 pr-11 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
              placeholder="Min. 6 characters"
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

        <div>
          <label className="block text-sm font-semibold text-foreground/80 mb-1.5">
            {t('common.confirmPassword')}
          </label>
          <input
            type={showPassword ? 'text' : 'password'}
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
            placeholder="Repeat password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-all"
        >
          {loading ? 'Creating account...' : t('auth.register')}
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
                Role-tailored workspaces
              </h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                Select your category to unlock the exact dashboard built for your responsibilities.
              </p>
            </div>
            <ul className="space-y-3 text-sm text-foreground/85">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Citizen:</strong> File complaints & verify fixes
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Authority:</strong> Oversee departments & escalations
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Supervisor:</strong> Dispatch work orders & teams
                </span>
              </li>
            </ul>
          </div>
          <p className="text-xs text-muted-foreground mt-8">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-primary hover:underline">
              {t('auth.signIn')}
            </Link>
            .
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-3 p-8 sm:p-10">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">{t('auth.register')}</h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              {t('auth.joinCivicProof')}
            </p>
          </div>

          {formContent}

          <div className="mt-7 text-center">
            <p className="text-sm text-muted-foreground">
              {t('auth.alreadyHaveAccount')}{' '}
              <Link to="/login" className="font-bold text-primary hover:underline">
                {t('auth.signIn')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
