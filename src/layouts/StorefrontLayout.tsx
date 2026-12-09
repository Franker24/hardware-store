import { LuArrowRight, LuClipboardList } from 'react-icons/lu';
import { Link, Outlet } from 'react-router-dom';
import { CustomCursor } from '../animations/CustomCursor';
import { SmoothScrollProvider } from '../animations/SmoothScrollProvider';
import { SkipLink } from '../components/layout/SkipLink';
import { FloatingWhatsAppLink } from '../features/quote/QuoteBuilder';
import { StorefrontFooter } from '../features/store-home/StorefrontFooter';
import { StorefrontHeader } from '../features/store-home/StorefrontHeader';
import { useQuote } from '../hooks/useQuote';
import { useStorePaths } from '../hooks/useStorePaths';

export default function StorefrontLayout() {
  const paths = useStorePaths();
  const { items, totalUnits } = useQuote();
  const hasMobileBottomBar = items.length > 0;

  return (
    <SmoothScrollProvider>
      <CustomCursor />
      <SkipLink targetId="main-content" />

      <div className="min-h-dvh flex flex-col bg-paper text-ink">
        <StorefrontHeader />

        <main id="main-content" className="flex-1">
          <Outlet />
        </main>

        <StorefrontFooter />
      </div>

      <FloatingWhatsAppLink hasMobileBottomBar={hasMobileBottomBar} />

      {/* Barra inferior fija en móvil cuando hay ítems en el presupuesto */}
      {hasMobileBottomBar && (
        <div className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <LuClipboardList size={18} strokeWidth={1.5} className="text-accent-ink shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink truncate">
                Presupuesto ({items.length})
              </p>
              <p className="text-[11px] font-mono text-muted tabular-nums">
                {totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'}
              </p>
            </div>
          </div>
          <Link
            to={paths.quote}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-ink text-paper text-xs font-medium shrink-0"
          >
            <span>Revisar</span>
            <LuArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      )}
    </SmoothScrollProvider>
  );
}
