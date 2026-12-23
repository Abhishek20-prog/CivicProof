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

describe('Auth registration validation & service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('defaults registerSchema role to CITIZEN and accepts AUTHORITY and SUPERVISOR', () => {
    const def = registerSchema.parse({ idToken: 'tok-1' })
    expect(def.role).toBe('CITIZEN')

    expect(registerSchema.parse({ idToken: 'tok-2', role: 'AUTHORITY' }).role).toBe('AUTHORITY')
    expect(registerSchema.parse({ idToken: 'tok-3', role: 'SUPERVISOR' }).role).toBe('SUPERVISOR')

    const invalid = registerSchema.safeParse({ idToken: 'tok-4', role: 'HIGHER_AUTHORITY' })
    expect(invalid.success).toBe(false)
  })

  it('registers users with CITIZEN, AUTHORITY, or SUPERVISOR role', async () => {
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

    const authorityUser = await authService.register('tok-auth', 'AUTHORITY')
    expect(authorityUser.role).toBe('AUTHORITY')

    const supervisorUser = await authService.register('tok-sup', 'SUPERVISOR')
    expect(supervisorUser.role).toBe('SUPERVISOR')

    await expect(
      authService.register('tok-bad', 'HIGHER_AUTHORITY'),
    ).rejects.toThrow('Invalid registration role')
  })
})
