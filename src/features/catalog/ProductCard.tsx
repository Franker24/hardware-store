import { LuCheck, LuPlus } from 'react-icons/lu';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AvailabilityBadge } from '../../components/ui/StatusPill';
import { ProductImage } from '../../components/ui/ProductImage';
import { getPublicAvailability } from '../../domain/pricing';
import type { PriceView, Product } from '../../domain/types';
import { useQuote } from '../../hooks/useQuote';
import { useStorePaths } from '../../hooks/useStorePaths';
import { cn } from '../../utils/cn';
import { formatARS } from '../../utils/format';

interface ProductCardProps {
  product: Product;
  price: PriceView;
  brandName?: string;
  compact?: boolean;
  priorityImage?: boolean;
}

export function ProductCard({
  product,
  price,
  brandName,
  compact = false,
  priorityImage = false,
}: ProductCardProps) {
  const paths = useStorePaths();
  const { addProductToQuote } = useQuote();
  const [justAdded, setJustAdded] = useState(false);

  const publicAvail = getPublicAvailability(product);
  const isOut = publicAvail === 'out_of_stock';
  const effectivePrice = price.sale ?? price.regular;

  const handleAdd = () => {
    addProductToQuote(product, 1, effectivePrice);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article
      data-reveal-item
      className="group flex flex-col justify-between border-b border-line pb-4 transition-colors hover:border-accent"
    >
      <Link
        to={paths.product(product.slug)}
        className="block focus-visible:outline-2 focus-visible:outline-accent-ink rounded-lg"
      >
        <div className="relative rounded-lg overflow-hidden bg-paper-deep">
          <ProductImage
            src={product.images[0]?.src}
            alt={product.images[0]?.alt ?? product.name}
            visualType={product.images[0]?.visualType}
            priority={priorityImage}
            imgClassName={cn(
              'group-hover:scale-[1.03]',
              isOut && 'opacity-60 grayscale-[35%]'
            )}
          />
          {price.discountPercent && (
            <span className="absolute top-2.5 left-2.5 w-11 h-11 rounded-full bg-accent text-ink font-mono text-[11px] font-bold leading-none flex flex-col items-center justify-center shadow-xs">
              <span>{price.discountPercent}%</span>
              <span className="text-[9px] font-normal">OFF</span>
            </span>
          )}
        </div>

        <div className={cn('pt-3', compact ? 'space-y-1' : 'space-y-1.5')}>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-muted">
            {brandName && <span className="uppercase">{brandName}</span>}
            {brandName && product.model && <span aria-hidden="true">·</span>}
            {product.model && <span>{product.model}</span>}
          </div>

          <h3
            className={cn(
              'font-medium text-ink leading-snug group-hover:text-accent-ink transition-colors line-clamp-2',
              compact ? 'text-sm min-h-[2.5rem]' : 'text-[15px] min-h-[2.625rem]'
            )}
          >
            {product.name}
          </h3>

          <div className="pt-1">
            {effectivePrice ? (
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-mono text-base sm:text-lg font-medium text-ink tabular-nums">
                  {formatARS(effectivePrice)}
                </span>
                {price.sale && price.regular && (
                  <span className="font-mono text-xs text-muted line-through tabular-nums">
                    {formatARS(price.regular)}
                  </span>
                )}
              </div>
            ) : (
              <span className="font-mono text-sm text-accent-ink font-medium">
                Consultar precio
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="mt-3 pt-2 flex items-center justify-between gap-2">
        <AvailabilityBadge status={publicAvail} />
        <button
          type="button"
          onClick={handleAdd}
          disabled={isOut}
          aria-label={`Agregar ${product.name} al presupuesto`}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:pointer-events-none',
            justAdded
              ? 'bg-sage-soft text-sage-ink border border-sage/40'
              : 'bg-surface border border-line text-ink hover:bg-ink hover:text-paper hover:border-ink'
          )}
        >
          {justAdded ? (
            <>
              <LuCheck size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Agregado</span>
            </>
          ) : (
            <>
              <LuPlus size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Presupuesto</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
