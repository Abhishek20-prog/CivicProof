import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type CardVariant = 'default' | 'elevated' | 'outline' | 'sage'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  padding?: boolean | 'sm' | 'md' | 'lg'
  interactive?: boolean
}

const variantClasses: Record<CardVariant, string> = {
  default: 'bg-card text-card-foreground border-border',
  elevated: 'bg-elevated text-foreground border-border',
  outline: 'bg-transparent text-foreground border-border',
  sage: 'bg-sage-light text-foreground border-border',
}

const paddingClasses: Record<string, string> = {
  true: 'p-6',
  false: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
}

export function Card({
  variant = 'default',
  padding = true,
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border transition-colors',
        variantClasses[variant],
        interactive && 'cursor-pointer hover:border-border/80',
        paddingClasses[padding === true || padding === false ? 'true' : padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface CardHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
  className?: string
}

export function CardHeader({ title, description, actions, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mt-4', className)}>{children}</div>
}

export function CardFooter({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mt-6 flex items-center justify-end gap-3', className)}>{children}</div>
}