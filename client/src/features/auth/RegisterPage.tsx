import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { useAuthStore } from '../../stores/auth'
import { getFirebaseAuth, isFirebaseConfigured } from '../../lib/firebase'
import { buildApiUrl } from '../../lib/apiClient'
import { BrandLogo } from '../../components'

export type RegistrationRole = 'CITIZEN'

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

  const [roleIntent, setRoleIntent] = useState<'CITIZEN' | 'SUPERVISOR' | 'AUTHORITY'>('CITIZEN')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [workEmail, setWorkEmail] = useState('')
  const [workPhone, setWorkPhone] = useState('')
  const [departmentName, setDepartmentName] = useState('')
  const [departmentPhone, setDepartmentPhone] = useState('')
  const [workRole, setWorkRole] = useState('')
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

    if (!/^\d{10}$/.test(mobileNumber.trim())) {
      setErrorMsg('Mobile number must be 10 digits.')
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
        body: JSON.stringify({
          idToken,
          profile: {
            firstName,
            lastName,
            mobileNumber,
          }
        }),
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
        verificationStatus?: string
        requestedRole?: string | null
        profile?: any
      }

      setAuth(idToken, {
        id: user.id,
        firebaseUid: user.firebaseUid,
        email: user.email,
        role: user.role as 'CITIZEN',
        accountStatus: user.accountStatus as 'ACTIVE' | 'SUSPENDED' | 'PENDING',
        verificationStatus: (user.verificationStatus ?? 'NONE') as any,
        requestedRole: (user.requestedRole ?? null) as any,
        profile: user.profile,
      })

      if (onRegisterSuccess) {
        onRegisterSuccess()
      }

      if (roleIntent === 'SUPERVISOR') {
        navigate('/verification/apply')
      } else if (roleIntent === 'AUTHORITY') {
        navigate('/verification/apply/authority')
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-foreground/80 mb-1.5">
              {t('auth.firstName')}
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
              placeholder="John"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground/80 mb-1.5">
              {t('auth.lastName')}
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
              placeholder="Doe"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-foreground/80 mb-1.5">
            {t('auth.mobileNumber')}
          </label>
          <input
            type="tel"
            required
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
            placeholder="10-digit mobile number"
          />
        </div>

        {roleIntent === 'AUTHORITY' && (
          <div className="space-y-4 p-4 bg-muted/20 border border-border rounded-xl">
            <p className="text-sm font-semibold text-foreground/80">{t('auth.authorityDetails')}</p>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.identityCard')}</label>
              <input type="file" accept="image/*,application/pdf" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.workEmail')}</label>
              <input type="email" value={workEmail} onChange={(e) => setWorkEmail(e.target.value)} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" placeholder="work@department.gov" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.workPhoneNumber')}</label>
              <input type="tel" value={workPhone} onChange={(e) => setWorkPhone(e.target.value)} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" placeholder="+1 (555) 000-0000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.departmentPhoneNumber')}</label>
              <input type="tel" value={departmentPhone} onChange={(e) => setDepartmentPhone(e.target.value)} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" placeholder="+1 (555) 000-0000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.departmentName')}</label>
              <input type="text" value={departmentName} onChange={(e) => setDepartmentName(e.target.value)} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" placeholder="Public Works Department" />
            </div>
          </div>
        )}

        {roleIntent === 'SUPERVISOR' && (
          <div className="space-y-4 p-4 bg-muted/20 border border-border rounded-xl">
            <p className="text-sm font-semibold text-foreground/80">{t('auth.supervisorDetails')}</p>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.workRole')}</label>
              <input type="text" value={workRole} onChange={(e) => setWorkRole(e.target.value)} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" placeholder="Field Supervisor" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.identityCard')}</label>
              <input type="file" accept="image/*,application/pdf" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.officialPapers')}</label>
              <input type="file" accept="image/*,application/pdf" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.workEmail')}</label>
              <input type="email" value={workEmail} onChange={(e) => setWorkEmail(e.target.value)} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" placeholder="work@department.gov" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.workPhoneNumber')}</label>
              <input type="tel" value={workPhone} onChange={(e) => setWorkPhone(e.target.value)} className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" placeholder="+1 (555) 000-0000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground/80 mb-1.5">{t('auth.visitingCard')}</label>
              <input type="file" accept="image/*" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition" />
            </div>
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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 pr-11 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition"
              placeholder={t('auth.minChars')}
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
            placeholder={t('auth.repeatPassword')}
          />
        </div>

        <div className="p-4 bg-muted/30 border border-border rounded-xl space-y-2">
          <label className="block text-sm font-semibold text-foreground/80 mb-1.5">
            Registering as
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['CITIZEN', 'SUPERVISOR', 'AUTHORITY'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleIntent(r)}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition border ${
                  roleIntent === r
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border text-foreground hover:bg-muted'
                }`}
              >
                {r.charAt(0) + r.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          {roleIntent !== 'CITIZEN' && (
            <p className="text-xs text-muted-foreground pt-1">
              {t('auth.citizenFirst', { role: roleIntent.toLowerCase() })}
            </p>
          )}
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
                {t('auth.civicAccount')}
              </h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                Register as a citizen to file complaints, upload evidence, and track resolution of civic issues.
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
                  <strong>Supervisor / Authority:</strong> Register as citizen, then apply for verification
                </span>
              </li>
            </ul>
          </div>
          <p className="text-xs text-muted-foreground mt-8">
            {t('auth.alreadyRegistered')}{' '}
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