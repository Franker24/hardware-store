import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant = 'neutral' | 'sage' | 'accent' | 'warning' | 'danger' | 'outline';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-paper-deep text-ink border border-line',
  sage: 'bg-sage-soft text-sage-ink border border-sage/30',
  accent: 'bg-accent-soft text-accent-ink border border-accent/30',
  warning: 'bg-accent-soft/70 text-warning border border-warning/30',
  danger: 'bg-danger/10 text-danger border border-danger/25',
  outline: 'bg-transparent text-ink border border-line',
};

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
