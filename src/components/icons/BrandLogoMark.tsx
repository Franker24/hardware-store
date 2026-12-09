import type { Brand } from '../../domain/types';

interface BrandLogoMarkProps {
  brand: Pick<Brand, 'id' | 'name' | 'slug'>;
}

/**
 * Emblemas tipográficos y geométricos distintivos para la tira de marcas,
 * inspirados en logotipos reales de ferretería e industria sobre fondo claro limpio.
 */
export function BrandLogoMark({ brand }: BrandLogoMarkProps) {
  switch (brand.id) {
    case 'bosch':
      return (
        <span className="inline-flex items-center gap-2.5 select-none">
          <svg viewBox="0 0 32 32" className="w-7 h-7 shrink-0" aria-hidden="true">
            <circle cx="16" cy="16" r="14" fill="none" stroke="#9CA3AF" strokeWidth="2.5" />
            <path d="M11 8v16M21 8v16M11 12h10M11 20h10" stroke="#6B7280" strokeWidth="2" />
          </svg>
          <span className="font-display font-black tracking-tight text-2xl text-[#D61F26] uppercase">
            BOSCH
          </span>
        </span>
      );

    case 'makita':
      return (
        <span className="inline-flex items-center select-none">
          <span className="font-display font-black italic tracking-[-0.04em] text-[26px] text-[#008C99]">
            Makita
          </span>
        </span>
      );

    case 'dewalt':
      return (
        <span className="inline-flex items-center rounded-xs bg-[#FFC900] border-2 border-[#111111] px-3 py-1 shadow-2xs select-none">
          <span className="font-display font-black tracking-tighter text-xl text-[#111111] uppercase">
            DEWALT
          </span>
        </span>
      );

    case 'stanley':
      return (
        <span className="inline-flex items-center bg-[#111111] px-3 py-1 rounded-xs border-b-4 border-[#FFC900] select-none">
          <span className="font-display font-black tracking-[0.04em] text-xl text-[#FFC900] uppercase">
            STANLEY
          </span>
        </span>
      );

    case 'ingco':
      return (
        <span className="inline-flex items-center gap-0.5 select-none">
          <span className="bg-[#111111] text-[#FFC900] font-display font-black text-xl px-2 py-0.5 rounded-l-xs tracking-tight uppercase">
            ING
          </span>
          <span className="bg-[#F59E0B] text-[#111111] font-display font-black text-xl px-2 py-0.5 rounded-r-xs tracking-tight uppercase">
            CO
          </span>
        </span>
      );

    case 'black-decker':
      return (
        <span className="inline-flex items-center border-2 border-[#EA580C] bg-[#FFFFFF] px-2.5 py-1 rounded-xs select-none">
          <span className="font-display font-black text-sm tracking-tight text-[#111111] uppercase">
            BLACK<span className="text-[#EA580C] mx-0.5">+</span>DECKER
          </span>
        </span>
      );

    case 'total-tools':
      return (
        <span className="inline-flex items-center gap-1.5 select-none">
          <span className="w-3 h-6 bg-[#0D9488] -skew-x-12 inline-block" aria-hidden="true" />
          <span className="font-display font-black tracking-wider text-xl text-[#0F766E] uppercase">
            TOTAL
          </span>
          <span className="font-mono text-[10px] font-bold text-[#52525B] uppercase tracking-widest">
            TOOLS
          </span>
        </span>
      );

    case 'einhell':
      return (
        <span className="inline-flex items-center bg-[#DC2626] px-3 py-1 rounded-xs select-none">
          <span className="font-display font-black italic tracking-tight text-xl text-[#FFFFFF]">
            Einhell
          </span>
        </span>
      );

    case 'bahco':
      return (
        <span className="inline-flex items-center gap-2 select-none">
          <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
            <path
              d="M4 14c4-6 12-6 18 0l2-3v6l-2-3c-6 6-14 6-18 0z"
              fill="#EA580C"
            />
          </svg>
          <span className="font-display font-black tracking-wide text-xl text-[#1F2937] uppercase">
            BAHCO
          </span>
        </span>
      );

    case 'bremen':
      return (
        <span className="inline-flex items-center border-y-2 border-[#1D4ED8] py-0.5 px-2 select-none">
          <span className="font-display font-black tracking-[0.12em] text-lg text-[#1E3A8A] uppercase">
            BREMEN
          </span>
        </span>
      );

    case 'schneider':
      return (
        <span className="inline-flex flex-col leading-none select-none">
          <span className="font-display font-black tracking-tight text-lg text-[#16A34A]">
            Schneider
          </span>
          <span className="font-sans text-[10px] font-bold tracking-[0.2em] text-[#15803D] uppercase mt-0.5">
            Electric
          </span>
        </span>
      );

    case 'sica':
      return (
        <span className="inline-flex items-center gap-1.5 select-none">
          <span className="w-6 h-6 rounded-xs bg-[#1E40AF] text-[#FFFFFF] font-display font-black text-xs inline-flex items-center justify-center">
            S
          </span>
          <span className="font-display font-black tracking-[0.14em] text-xl text-[#1E40AF] uppercase">
            SICA
          </span>
        </span>
      );

    case 'sika':
      return (
        <span className="inline-flex items-center gap-1.5 select-none">
          <span className="inline-flex items-center justify-center w-8 h-7 bg-[#E11D48] text-[#FFC900] font-display font-black text-sm tracking-tight rounded-t-md">
            Sika
          </span>
        </span>
      );

    case 'fischer':
      return (
        <span className="inline-flex items-center gap-1.5 select-none">
          <span className="w-2.5 h-6 bg-[#DC2626] inline-block" aria-hidden="true" />
          <span className="font-display font-extrabold tracking-tight text-xl text-[#111827] lowercase">
            fischer
          </span>
        </span>
      );

    case 'wurth':
      return (
        <span className="inline-flex items-center gap-2 select-none">
          <span className="bg-[#DC2626] text-[#FFFFFF] font-display font-black text-xs px-1.5 py-1 rounded-xs">
            W
          </span>
          <span className="font-display font-black tracking-[0.08em] text-xl text-[#111111] uppercase">
            WÜRTH
          </span>
        </span>
      );

    default:
      return (
        <span className="font-display font-black tracking-tight text-xl text-[#111111] uppercase select-none">
          {brand.name}
        </span>
      );
  }
}
