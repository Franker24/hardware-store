import { LuMinus, LuPlus } from 'react-icons/lu';
import { cn } from '../../utils/cn';

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  compact?: boolean;
  label?: string;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 999,
  compact = false,
  label = 'Cantidad',
}: QuantityStepperProps) {
  const btnClass = compact
    ? 'h-9 w-9 min-h-[36px] min-w-[36px]'
    : 'h-11 w-11 min-h-[44px] min-w-[44px]';

  return (
    <div
      className="inline-flex items-center border border-line rounded-lg bg-surface overflow-hidden"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Disminuir cantidad"
        className={cn(
          btnClass,
          'inline-flex items-center justify-center text-ink hover:bg-paper-deep disabled:opacity-35 transition-colors cursor-pointer'
        )}
      >
        <LuMinus size={15} strokeWidth={1.5} />
      </button>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => {
          const parsed = parseInt(e.target.value, 10);
          if (!Number.isNaN(parsed)) {
            onChange(Math.max(min, Math.min(max, parsed)));
          }
        }}
        className={cn(
          'w-12 text-center font-mono text-sm tabular-nums text-ink bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
          compact ? 'h-9' : 'h-11'
        )}
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Aumentar cantidad"
        className={cn(
          btnClass,
          'inline-flex items-center justify-center text-ink hover:bg-paper-deep disabled:opacity-35 transition-colors cursor-pointer'
        )}
      >
        <LuPlus size={15} strokeWidth={1.5} />
      </button>
    </div>
  );
}
