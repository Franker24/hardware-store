import { cn } from '../../utils/cn';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
}

export function Switch({ checked, onChange, label, id, disabled }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent-ink disabled:opacity-45',
        checked ? 'bg-sage-ink border-sage-ink' : 'bg-paper-deep border-line'
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none inline-block h-5 w-5 translate-y-[1px] rounded-full bg-surface shadow-xs transition-transform duration-200',
          checked ? 'translate-x-[21px]' : 'translate-x-[1px]'
        )}
      />
    </button>
  );
}
