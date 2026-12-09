import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { FiX } from 'react-icons/fi';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import { cn } from '../../utils/cn';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: 'right' | 'left' | 'bottom';
  sizeClass?: string;
  children: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = 'right',
  sizeClass = 'w-full max-w-xl',
  children,
}: DrawerProps) {
  const { reducedMotion } = useMotionPreferences();
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    triggerRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const initialTransform =
    side === 'left'
      ? { x: '-100%', y: 0 }
      : side === 'bottom'
        ? { x: 0, y: '100%' }
        : { x: '100%', y: 0 };

  const panelPositionClass =
    side === 'left'
      ? 'mr-auto h-dvh max-h-dvh border-r border-line rounded-r-xl'
      : side === 'bottom'
        ? 'mt-auto mb-0 mx-auto w-full max-w-2xl max-h-[88dvh] border-t border-line rounded-t-2xl'
        : 'ml-auto h-dvh max-h-dvh border-l border-line rounded-l-xl';

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pf-drawer-title"
          data-lenis-prevent
          className="fixed inset-0 z-[110] flex"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-ink/45 backdrop-blur-xs"
          />

          {/* Panel */}
          <motion.div
            initial={reducedMotion ? false : initialTransform}
            animate={{ x: 0, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : initialTransform}
            transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'relative z-10 flex flex-col bg-surface text-ink shadow-2xl overflow-hidden',
              panelPositionClass,
              side !== 'bottom' && sizeClass
            )}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-line bg-surface shrink-0">
              <div className="min-w-0">
                <h2 id="pf-drawer-title" className="font-display text-lg font-bold text-ink truncate">
                  {title}
                </h2>
                {subtitle && <p className="text-xs text-muted truncate mt-0.5">{subtitle}</p>}
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                aria-label="Cerrar panel"
                className="h-11 w-11 inline-flex items-center justify-center rounded-lg border border-line bg-paper text-ink hover:bg-ink hover:text-paper hover:border-ink transition-colors shrink-0 cursor-pointer"
              >
                <FiX size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 bg-surface" data-lenis-prevent>
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
