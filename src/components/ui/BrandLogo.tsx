import { BRAND_CONFIG } from '../../config/brand.config';
import { cn } from '../../utils/cn';

interface BrandLogoProps {
  variant?: 'header' | 'drawer' | 'footer';
  className?: string;
}

/**
 * Renderiza el logotipo oficial cargado para Ferretería PUNTO FIRME
 * adaptado tanto para fondos claros (Header/Drawer) como oscuros (Footer).
 */
export function BrandLogo({ variant = 'header', className }: BrandLogoProps) {
  if (variant === 'footer') {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-lg bg-[#FFFFFF] px-3.5 py-2 shadow-sm border border-white/10 shrink-0',
          className
        )}
      >
        <img
          src={BRAND_CONFIG.images.logo}
          alt="Ferretería PUNTO FIRME — Ferretería Industrial"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-9 sm:h-11 w-auto max-w-[240px] object-contain"
        />
      </span>
    );
  }

  return (
    <span className={cn('inline-flex items-center shrink-0', className)}>
      <img
        src={BRAND_CONFIG.images.logo}
        alt="Ferretería PUNTO FIRME — Ferretería Industrial"
        decoding="async"
        referrerPolicy="no-referrer"
        className={cn(
          'w-auto object-contain select-none mix-blend-multiply',
          variant === 'drawer' ? 'h-9 max-w-[190px]' : 'h-8 sm:h-10 md:h-11 max-w-[175px] sm:max-w-[235px]'
        )}
      />
    </span>
  );
}
