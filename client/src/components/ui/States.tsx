import type { ReactNode } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { Card } from './Card'
import { cn } from '../../lib/utils'

export function LoadingState({
  label = 'Loading…',
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card py-16 text-muted-foreground',
        className,
      )}
    >
      <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  action,
  className,
}: {
  title?: string
  message?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <Card variant="outline" className={cn('border-destructive/30 py-12 text-center', className)}>
      <div className="mx-auto flex max-w-sm flex-col items-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-badge-danger-bg text-badge-danger-fg">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {message && <p className="mt-1 text-sm text-muted-foreground">{message}</p>}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </Card>
  )
}