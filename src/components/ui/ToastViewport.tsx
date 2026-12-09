import { LuCircleCheck, LuInfo, LuTriangleAlert, LuX } from 'react-icons/lu';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToastStore, type ToastItem } from '../../stores/toastStore';
import { cn } from '../../utils/cn';

function ToastCard({ toast }: { toast: ToastItem }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const navigate = useNavigate();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const ms = toast.durationMs ?? 5000;
    const timer = window.setTimeout(() => dismiss(toast.id), ms);
    return () => window.clearTimeout(timer);
  }, [dismiss, paused, toast.durationMs, toast.id]);

  const Icon =
    toast.variant === 'success'
      ? LuCircleCheck
      : toast.variant === 'warning' || toast.variant === 'danger'
        ? LuTriangleAlert
        : LuInfo;

  const iconColor =
    toast.variant === 'success'
      ? 'text-sage-ink'
      : toast.variant === 'warning'
        ? 'text-warning'
        : toast.variant === 'danger'
          ? 'text-danger'
          : 'text-accent-ink';

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn(
        'pointer-events-auto flex items-start gap-3 w-full max-w-sm rounded-lg border border-line bg-surface p-3.5 shadow-lg text-ink transition-all'
      )}
    >
      <Icon size={18} strokeWidth={1.5} className={cn('mt-0.5 shrink-0', iconColor)} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink">{toast.title}</p>
        {toast.description && (
          <p className="text-xs text-muted mt-0.5 line-clamp-2">{toast.description}</p>
        )}
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              if (toast.action?.onClick) toast.action.onClick();
              if (toast.action?.to) navigate(toast.action.to);
              dismiss(toast.id);
            }}
            className="mt-2 inline-flex items-center text-xs font-medium text-accent-ink underline underline-offset-4 hover:text-ink cursor-pointer"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Cerrar notificación"
        className="h-7 w-7 inline-flex items-center justify-center rounded text-muted hover:text-ink hover:bg-paper-deep shrink-0 cursor-pointer"
      >
        <LuX size={15} strokeWidth={1.5} />
      </button>
    </div>
  );
}

export function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2.5 pointer-events-none max-w-[calc(100vw-2rem)]"
    >
      {toasts.map((t) => (
        <ToastCard key={t.id} toast={t} />
      ))}
    </div>
  );
}
