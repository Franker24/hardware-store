import { LuArrowUpRight } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import type { Brand } from '../../domain/types';
import { useStorePaths } from '../../hooks/useStorePaths';

interface BrandCardProps {
  brand: Brand;
  productCount: number;
}

export function BrandCard({ brand, productCount }: BrandCardProps) {
  const paths = useStorePaths();

  return (
    <Link
      to={paths.brand(brand.slug)}
      className="group flex flex-col justify-between p-6 border-b border-line bg-surface/70 hover:bg-surface hover:border-accent transition-colors rounded-t-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-2xl font-bold tracking-tight text-ink group-hover:text-accent-ink transition-colors">
            {brand.name}
          </p>
          {brand.specialty && (
            <p className="text-xs text-muted mt-1">{brand.specialty}</p>
          )}
        </div>
        <LuArrowUpRight
          size={18}
          strokeWidth={1.5}
          aria-hidden="true"
          className="text-muted group-hover:text-accent-ink transition-colors shrink-0"
        />
      </div>

      <div className="mt-6 flex items-center justify-between text-xs font-mono text-muted">
        <span>Marca de referencia</span>
        <span className="tabular-nums">{productCount} productos</span>
      </div>
    </Link>
  );
}
