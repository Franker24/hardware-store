import { LuClipboardList } from 'react-icons/lu';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuote } from '../../hooks/useQuote';
import { useStorePaths } from '../../hooks/useStorePaths';
import { cn } from '../../utils/cn';

export function QuoteBadge() {
  const paths = useStorePaths();
  const { items, totalUnits } = useQuote();
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (totalUnits === 0) return;
    setPulse(true);
    const t = window.setTimeout(() => setPulse(false), 380);
    return () => window.clearTimeout(t);
  }, [totalUnits]);

  return (
    <Link
      to={paths.quote}
      aria-label={`Ver presupuesto (${items.length} artículos, ${totalUnits} unidades)`}
      className={cn(
        'inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-line bg-surface text-ink hover:border-ink transition-all whitespace-nowrap shrink-0',
        pulse && 'scale-105 border-accent bg-accent-soft/40'
      )}
    >
      <LuClipboardList size={17} strokeWidth={1.5} aria-hidden="true" />
      <span className="hidden sm:inline text-xs font-medium">Presupuesto</span>
      <span
        className={cn(
          'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full font-mono text-[11px] font-bold tabular-nums transition-colors',
          items.length > 0 ? 'bg-accent text-ink' : 'bg-paper-deep text-muted'
        )}
      >
        {items.length}
      </span>
    </Link>
  );
}
