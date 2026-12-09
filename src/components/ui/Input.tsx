import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full h-11 px-3.5 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-muted-soft/80 transition-colors focus:border-accent-ink focus:outline-none disabled:opacity-50 disabled:bg-paper-deep',
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        'w-full min-h-[100px] p-3.5 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-muted-soft/80 transition-colors focus:border-accent-ink focus:outline-none disabled:opacity-50 disabled:bg-paper-deep resize-y',
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';
