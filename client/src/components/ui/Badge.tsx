import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type BadgeVariant =
  | 'submitted'
  | 'in-progress'
  | 'awaiting'
  | 'resolved'
  | 'rejected'
  | 'neutral'
  | 'info'
  | 'warning'
  | 'destructive'
  | 'secondary'
  | 'outline'

const variantClasses: Record<BadgeVariant, string> = {
  submitted: 'bg-badge-success-bg text-badge-success-fg',
  'in-progress': 'bg-badge-progress-bg text-badge-progress-fg',
  awaiting: 'bg-lime-accent text-on-lime',
  resolved: 'bg-badge-success-bg text-badge-success-fg',
  rejected: 'bg-badge-danger-bg text-badge-danger-fg',
  neutral: 'bg-muted text-muted-foreground',
  info: 'bg-badge-info-bg text-badge-info-fg',
  warning: 'bg-badge-warn-bg text-badge-warn-fg',
  destructive: 'bg-badge-danger-bg text-badge-danger-fg',
  secondary: 'bg-secondary text-secondary-foreground',
  outline: 'border border-border bg-transparent text-foreground',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children: ReactNode
}

export function Badge({ variant = 'neutral', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}