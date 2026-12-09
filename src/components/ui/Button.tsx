import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant =
  | 'primary-ink'
  | 'primary-accent'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'whatsapp';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  pill?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  'primary-ink': 'bg-ink text-paper hover:bg-accent hover:text-ink border border-transparent',
  'primary-accent': 'bg-accent text-ink hover:bg-ink hover:text-paper border border-transparent',
  secondary: 'bg-transparent text-ink border border-line hover:border-ink hover:bg-surface',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-paper-deep',
  danger: 'bg-danger text-surface border border-transparent hover:opacity-90',
  whatsapp: 'bg-whatsapp text-surface border border-transparent hover:opacity-90',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 min-h-[36px] px-3.5 text-xs',
  md: 'h-11 min-h-[44px] px-5 text-sm',
  lg: 'h-[52px] min-h-[52px] px-7 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary-ink',
      size = 'md',
      loading = false,
      pill = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none cursor-pointer',
          pill ? 'rounded-full' : 'rounded-lg',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!loading && rightIcon}
      </button>
    );
  }
);
Button.displayName = 'Button';
