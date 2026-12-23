import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  theme: Theme
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: Theme) => void
  setResolvedTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
}

const THEME_KEY = 'civicproof_theme'

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: 'light',

      setTheme: (theme) => {
        set({ theme })
        // Resolve immediately for non-system values
        if (theme !== 'system') {
          set({ resolvedTheme: theme })
          applyThemeToDocument(theme)
        } else {
          // For system, respect OS preference
          const osTheme = matchSystemTheme()
          set({ resolvedTheme: osTheme })
          applyThemeToDocument(osTheme)
        }
      },

      setResolvedTheme: (resolvedTheme) => {
        set({ resolvedTheme })
        applyThemeToDocument(resolvedTheme)
      },

      toggleTheme: () => {
        const current = get().resolvedTheme
        const next = current === 'light' ? 'dark' : 'light'
        set({ theme: next, resolvedTheme: next })
        applyThemeToDocument(next)
      },
    }),
    {
      name: THEME_KEY,
      partialize: (state) => ({ theme: state.theme }),
    },
  ),
)

function applyThemeToDocument(theme: 'light' | 'dark') {
  if (typeof document === 'undefined') return
  if (theme === 'dark') {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

function matchSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Initialize theme on module load (runs before app mounts)
export function initializeTheme() {
  const state = useThemeStore.getState()
  if (state.theme === 'system') {
    const osTheme = matchSystemTheme()
    state.setResolvedTheme(osTheme)
  } else {
    state.setResolvedTheme(state.theme)
  }

  // Listen for system preference changes when in system mode
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (event: MediaQueryListEvent) => {
      const currentTheme = useThemeStore.getState().theme
      if (currentTheme === 'system') {
        useThemeStore.getState().setResolvedTheme(event.matches ? 'dark' : 'light')
      }
    }
    mediaQuery.addEventListener('change', handler)
  }
}
