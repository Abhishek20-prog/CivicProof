import React from 'react'
import { describe, it, expect, beforeEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import ReactDOM from 'react-dom/client'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import { useAuthStore, type User } from '../stores/auth'
import { AuthenticationGuard } from './AuthenticationGuard'
import { RoleGuard } from './RoleGuard'
import { UnauthorizedPage } from './UnauthorizedPage'
import { NotFoundPage } from './NotFoundPage'
import { CitizenLayout } from '../layouts/CitizenLayout'
import { WorkerLayout } from '../layouts/WorkerLayout'
import { AuthorityLayout } from '../layouts/AuthorityLayout'

const renderMemoryRoutes = async (element: React.ReactElement, initialPath: string) => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = ReactDOM.createRoot(container)
  await act(async () => {
    root.render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[initialPath]}>{element}</MemoryRouter>
      </I18nextProvider>
    )
  })
  return {
    container,
    unmount: async () => {
      await act(async () => {
        root.unmount()
      })
      container.remove()
    },
  }
}

const makeUser = (role: User['role']): User => ({
  id: 'u1',
  firebaseUid: 'fb-1',
  email: `${role.toLowerCase()}@civicproof.test`,
  role,
  accountStatus: 'ACTIVE',
  verificationStatus: 'NONE',
  requestedRole: null,
})

describe('Frontend route guards, layouts, and i18n pages', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().logout()
  })

  it('redirects unauthenticated visitors from protected routes to /login', async () => {
    const { container, unmount } = await renderMemoryRoutes(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<AuthenticationGuard />}>
          <Route path="/complaints" element={<div>Protected Complaints</div>} />
        </Route>
      </Routes>,
      '/complaints',
    )

    expect(container.textContent).toContain('Login Screen')
    expect(container.textContent).not.toContain('Protected Complaints')
    await unmount()
  })

  it('allows authenticated users through AuthenticationGuard and renders CitizenLayout with translated nav', async () => {
    useAuthStore.getState().setAuth('token-123', makeUser('CITIZEN'))

    const { container, unmount } = await renderMemoryRoutes(
      <Routes>
        <Route element={<AuthenticationGuard />}>
          <Route element={<CitizenLayout />}>
            <Route path="/complaints" element={<div>Citizen Complaints Content</div>} />
          </Route>
        </Route>
      </Routes>,
      '/complaints',
    )

    expect(container.textContent).toContain('Citizen Complaints Content')
    expect(container.textContent).toContain('Complaints')
    expect(container.textContent).toContain('Evidence')
    expect(container.textContent).not.toContain('nav.complaints')
    await unmount()
  })

  it('redirects users lacking required role to /unauthorized and renders translated message', async () => {
    useAuthStore.getState().setAuth('token-123', makeUser('CITIZEN'))

    const { container, unmount } = await renderMemoryRoutes(
      <Routes>
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route
          path="/authority"
          element={
            <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
              <div>Authority Dashboard</div>
            </RoleGuard>
          }
        />
      </Routes>,
      '/authority',
    )

    expect(container.textContent).toContain('Forbidden: insufficient permissions')
    expect(container.textContent).not.toContain('Authority Dashboard')
    await unmount()
  })

  it('allows matching role in RoleGuard and renders WorkerLayout / AuthorityLayout nav', async () => {
    useAuthStore.getState().setAuth('token-123', makeUser('FIELD_WORKER'))
    const workerView = await renderMemoryRoutes(
      <Routes>
        <Route element={<WorkerLayout />}>
          <Route
            path="/work-orders"
            element={
              <RoleGuard roles={['FIELD_WORKER', 'SUPERVISOR']}>
                <div>Worker Orders Content</div>
              </RoleGuard>
            }
          />
        </Route>
      </Routes>,
      '/work-orders',
    )
    expect(workerView.container.textContent).toContain('Worker Orders Content')
    expect(workerView.container.textContent).toContain('Work Orders')
    expect(workerView.container.textContent).toContain('Assignments')
    await workerView.unmount()

    useAuthStore.getState().setAuth('token-456', makeUser('AUTHORITY'))
    const authorityView = await renderMemoryRoutes(
      <Routes>
        <Route element={<AuthorityLayout />}>
          <Route
            path="/departments"
            element={
              <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
                <div>Departments Content</div>
              </RoleGuard>
            }
          />
        </Route>
      </Routes>,
      '/departments',
    )
    expect(authorityView.container.textContent).toContain('Departments Content')
    expect(authorityView.container.textContent).toContain('Authority')
    expect(authorityView.container.textContent).toContain('Departments')
    await authorityView.unmount()
  })

  it('renders translated NotFoundPage for unknown routes', async () => {
    const { container, unmount } = await renderMemoryRoutes(
      <Routes>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>,
      '/non-existent',
    )

    expect(container.textContent).toContain('Page not found')
    expect(container.textContent).toContain('Home')
    await unmount()
  })
})
