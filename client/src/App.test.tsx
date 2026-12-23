import { describe, it, expect, beforeEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import ReactDOM from 'react-dom/client'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18n from './i18n'
import { App } from './App'
import { PublicLayout } from './layouts/PublicLayout'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './features/auth/LoginPage'
import { RegisterPage } from './features/auth/RegisterPage'
import { ThemeToggleCompact } from './components/ThemeToggle'
import { useThemeStore } from './stores/theme'

const renderAtRoute = async (path: string) => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = ReactDOM.createRoot(container)
  await act(async () => {
    root.render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<LandingPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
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

describe('CivicProof Client Foundation & Landing Page', () => {
  beforeEach(async () => {
    useThemeStore.getState().setTheme('light')
    await act(async () => {
      await i18n.changeLanguage('en')
    })
  })

  it('exports the root App component', () => {
    expect(App).toBeTypeOf('function')
  })

  it('renders LandingPage with English copy, dynamic year, and switches to Hindi live', async () => {
    const { container, unmount } = await renderAtRoute('/')

    expect(container.textContent).toContain('Sign in')
    expect(container.textContent).toContain('Create account')
    expect(container.textContent).toContain('Your City.')
    expect(container.textContent).toContain('Real Accountability.')
    expect(container.textContent).toContain('Explore Complaints')
    expect(container.textContent).toContain('Get Started')
    expect(container.textContent).toContain('Every Report Starts with Context')
    expect(container.textContent).toContain('Every Action Leaves a Trail')
    expect(container.textContent).toContain('Evidence Before Resolution')
    expect(container.textContent).toContain('Better Cities Begin with Accountable Action.')
    expect(container.textContent).toContain(`© ${new Date().getFullYear()} CivicProof`)

    // Ensure no raw translation keys leak into visible text
    expect(container.textContent).not.toContain('auth.signIn')
    expect(container.textContent).not.toContain('auth.createAccount')
    expect(container.textContent).not.toContain('landing.')

    // Click language switcher button to switch to Hindi without reload
    const langBtn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Switch language to Hindi"]',
    )
    expect(langBtn).not.toBeNull()
    await act(async () => {
      langBtn?.click()
    })

    expect(container.textContent).toContain('लॉग इन करें')
    expect(container.textContent).toContain('खाता बनाएँ')
    expect(container.textContent).toContain('आपका शहर।')
    expect(container.textContent).toContain('शिकायतें देखें')
    expect(container.textContent).toContain('शुरू करें')

    await unmount()
  })

  it('renders LoginPage inside PublicLayout at /login with brand logo and clean titles', async () => {
    const { container, unmount } = await renderAtRoute('/login')
    const logoImg = container.querySelector('img[src="/logo.png"]')
    expect(logoImg).not.toBeNull()
    expect(container.textContent).toContain('Welcome back')
    expect(container.textContent).toContain('Sign in to your CivicProof account')
    expect(container.textContent).not.toContain('auth.signIn')
    expect(container.textContent).not.toContain('auth.register')
    await unmount()
  })

  it('renders RegisterPage inside PublicLayout at /register with Citizen, Authority, and Supervisor checkboxes', async () => {
    const { container, unmount } = await renderAtRoute('/register')
    expect(container.textContent).toContain('Register')
    expect(container.textContent).toContain('Join CivicProof to report and track civic issues.')

    const checkboxes = Array.from(
      container.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name="role"]'),
    )
    expect(checkboxes.map((cb) => cb.value)).toEqual(['CITIZEN', 'AUTHORITY', 'SUPERVISOR'])
    expect(checkboxes[0].checked).toBe(true)

    await act(async () => {
      checkboxes[1].click()
    })
    expect(checkboxes[1].checked).toBe(true)
    expect(checkboxes[0].checked).toBe(false)

    await unmount()
  })

  it('renders a single theme toggle button that switches between light and dark', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = ReactDOM.createRoot(container)
    await act(async () => {
      root.render(<ThemeToggleCompact />)
    })

    const buttons = container.querySelectorAll('button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0].textContent).toContain('Dark')

    await act(async () => {
      buttons[0].click()
    })
    expect(useThemeStore.getState().resolvedTheme).toBe('dark')
    expect(buttons[0].textContent).toContain('Light')

    await act(async () => {
      root.unmount()
    })
    container.remove()
  })
})
