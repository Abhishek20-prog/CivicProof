import { describe, it, expect, vi, beforeEach } from 'vitest'
import { registerSchema } from './auth.validation'

const verifyIdTokenMock = vi.hoisted(() => vi.fn())
const findOneMock = vi.hoisted(() => vi.fn())
const createMock = vi.hoisted(() => vi.fn())

vi.mock('../../config/firebase', () => ({
  admin: {
    auth: () => ({
      verifyIdToken: verifyIdTokenMock,
    }),
  },
}))

vi.mock('../users/user.model', () => ({
  User: {
    findOne: findOneMock,
    create: createMock,
  },
}))

describe('Auth registration validation & security', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('strips any client-supplied role from registerSchema', () => {
    const parsed = registerSchema.parse({
      idToken: 'tok-1',
      role: 'AUTHORITY',
    } as unknown)
    expect(parsed).toEqual({ idToken: 'tok-1' })
    expect((parsed as Record<string, unknown>).role).toBeUndefined()
  })

  it('always registers public accounts as CITIZEN even if a privileged role is passed', async () => {
    verifyIdTokenMock.mockResolvedValue({
      uid: 'fb-uid-1',
      email: 'user@civicproof.test',
      name: 'Test User',
    })
    findOneMock.mockResolvedValue(null)
    createMock.mockImplementation(async (doc: Record<string, unknown>) => ({
      _id: 'user-1',
      ...doc,
    }))

    const { authService } = await import('./auth.service')

    const authorityAttempt = await authService.register('tok-auth')
    expect(authorityAttempt.role).toBe('CITIZEN')

    const supervisorAttempt = await authService.register('tok-sup')
    expect(supervisorAttempt.role).toBe('CITIZEN')

    const higherAttempt = await authService.register('tok-ha')
    expect(higherAttempt.role).toBe('CITIZEN')
  })
})
