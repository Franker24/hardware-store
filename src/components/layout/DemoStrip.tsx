import { LuGrid2X2, LuSlidersHorizontal } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { BRAND_CONFIG } from '../../config/brand.config';
import { useStorePaths } from '../../hooks/useStorePaths';

export function DemoStrip() {
  const paths = useStorePaths();

  return (
    <div
      role="region"
      aria-label="Barra superior de demostración"
      className="bg-[#111111] text-[#FFFFFF] text-[11px] sm:text-xs border-b border-white/10"
    >
      <div className="mx-auto max-w-[1400px] px-3 sm:px-6 lg:px-10 min-h-[32px] py-1 flex items-center justify-between gap-2">
        <p className="text-white/80 tracking-wide truncate">
          {BRAND_CONFIG.demoStripLabel}
        </p>
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link
            to={paths.products}
            className="hidden sm:inline-flex items-center gap-1.5 text-white/80 hover:text-white transition-colors whitespace-nowrap"
          >
            <LuGrid2X2 size={13} strokeWidth={1.6} aria-hidden="true" />
            <span>Catálogo</span>
          </Link>
          <Link
            to={paths.admin}
            className="inline-flex items-center gap-1.5 font-semibold text-[#FFC900] hover:text-white transition-colors whitespace-nowrap"
          >
            <LuSlidersHorizontal size={13} strokeWidth={1.6} aria-hidden="true" />
            <span>Panel admin</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
