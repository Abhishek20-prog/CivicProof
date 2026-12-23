import React from 'react'
import { Sun, Moon } from 'lucide-react'
import { useThemeStore } from '../stores/theme'
import { cn } from '@/lib/utils'

const toggleClassName = cn(
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/80 text-foreground transition-colors hover:bg-accent',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
)

export const ThemeToggle: React.FC = () => {
  const { resolvedTheme, toggleTheme } = useThemeStore()
  const isDark = resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(toggleClassName, 'px-3 py-2 text-xs font-semibold')}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun className="h-4 w-4 text-primary" aria-hidden="true" /> : <Moon className="h-4 w-4 text-primary" aria-hidden="true" />}
      <span>{isDark ? 'Light' : 'Dark'}</span>
    </button>
  )
}

export const ThemeToggleCompact: React.FC = () => {
  const { resolvedTheme, toggleTheme } = useThemeStore()
  const isDark = resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(toggleClassName, 'h-9 px-3 text-xs font-semibold')}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun className="h-4 w-4 text-primary" aria-hidden="true" /> : <Moon className="h-4 w-4 text-primary" aria-hidden="true" />}
      <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  )
}

export default ThemeToggle