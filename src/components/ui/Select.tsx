import { LuChevronDown } from 'react-icons/lu';
import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            'w-full h-11 pl-3.5 pr-9 rounded-lg bg-surface border border-line text-sm text-ink appearance-none transition-colors focus:border-accent-ink focus:outline-none disabled:opacity-50',
            className
          )}
          {...props}
        >
          {children}
        </select>
        <LuChevronDown
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        />
      </div>
    );
  }
);
Select.displayName = 'Select';
