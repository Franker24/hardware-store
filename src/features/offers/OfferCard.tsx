import { motion } from 'framer-motion';
import { LuCheck, LuPlus } from 'react-icons/lu';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductImage } from '../../components/ui/ProductImage';
import { getPublicAvailability } from '../../domain/pricing';
import type { PriceView, Product } from '../../domain/types';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import { useQuote } from '../../hooks/useQuote';
import { useStorePaths } from '../../hooks/useStorePaths';
import { cn } from '../../utils/cn';
import { formatARS, formatDateShort } from '../../utils/format';

interface OfferCardProps {
  product: Product;
  price: PriceView;
  brandName?: string;
  darkSurface?: boolean;
}

export function OfferCard({
  product,
  price,
  brandName,
}: OfferCardProps) {
  const paths = useStorePaths();
  const { addProductToQuote } = useQuote();
  const { reducedMotion } = useMotionPreferences();
  const [justAdded, setJustAdded] = useState(false);

  const isOut = getPublicAvailability(product) === 'out_of_stock';
  const mainPrice = price.sale ?? price.regular;

  const handleAdd = () => {
    addProductToQuote(product, 1, mainPrice);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <motion.article
      data-reveal-item
      whileHover={reducedMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'group flex flex-col justify-between rounded-xl border border-line bg-surface p-4 text-ink shadow-xs transition-colors hover:border-accent'
      )}
    >
      <Link
        to={paths.product(product.slug)}
        className="block rounded-md focus-visible:outline-2 focus-visible:outline-accent-ink"
      >
        <div className="relative rounded-lg overflow-hidden bg-surface">
          <ProductImage
            src={product.images[0]?.src}
            alt={product.images[0]?.alt ?? product.name}
            visualType={product.images[0]?.visualType}
            className="bg-surface"
            imgClassName="group-hover:scale-[1.04]"
          />
          {price.discountPercent && (
            <div className="absolute top-2.5 left-2.5 w-12 h-12 rounded-full bg-accent text-ink border border-ink/10 font-mono text-xs font-bold leading-none flex flex-col items-center justify-center shadow-sm">
              <span>{price.discountPercent}%</span>
              <span className="text-[9px] font-bold uppercase">OFF</span>
            </div>
          )}
          {price.validUntil && (
            <span className="absolute bottom-2 right-2 rounded bg-ink text-accent px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums">
              Hasta {formatDateShort(price.validUntil)}
            </span>
          )}
        </div>

        {/* Línea divisoria acentuada amarilla */}
        <div className="mt-3 pt-3.5 border-t-2 border-accent text-center">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-muted">
            {brandName && <span className="uppercase">{brandName}</span>}
            {brandName && product.model && <span aria-hidden="true">·</span>}
            {product.model && <span>{product.model}</span>}
          </div>

          <h3 className="font-medium text-sm sm:text-[15px] text-ink leading-snug mt-1 min-h-[2.625rem] line-clamp-2 group-hover:text-accent-ink transition-colors">
            {product.name}
          </h3>

          {/* Jerarquía de precios centrada igual a ofertas_ferre en paleta Editorial Minimal */}
          <div className="mt-3 space-y-1">
            {mainPrice ? (
              <>
                <div className="flex flex-wrap items-baseline justify-center gap-2">
                  {price.sale && price.regular && (
                    <span className="font-mono text-xs text-muted line-through tabular-nums">
                      {formatARS(price.regular)}
                    </span>
                  )}
                  <span className="font-display text-xl font-bold text-accent-ink tabular-nums">
                    {formatARS(mainPrice)}
                  </span>
                </div>
                {price.transfer && (
                  <p className="font-mono text-xs text-sage-ink tabular-nums">
                    <span className="font-semibold">{formatARS(price.transfer)}</span>{' '}
                    <span>con Transferencia</span>
                  </p>
                )}
                {price.installment && (
                  <p className="text-xs text-ink tabular-nums">
                    <span className="font-semibold">{price.installment.count} cuotas</span>{' '}
                    {price.installment.interestFree ? 'sin interés ' : ''}de{' '}
                    <span className="font-mono font-semibold">
                      {formatARS(price.installment.amount)}
                    </span>
                  </p>
                )}
              </>
            ) : (
              <p className="font-mono text-sm font-medium text-accent-ink">
                Consultar precio
              </p>
            )}
          </div>
        </div>
      </Link>

      <div className="mt-4 pt-3 border-t border-line flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-muted">Presupuesto</span>
        <button
          type="button"
          onClick={handleAdd}
          disabled={isOut}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40',
            justAdded
              ? 'bg-sage-soft text-sage-ink'
              : 'bg-ink text-paper hover:bg-accent hover:text-ink'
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
              <span>Agregar</span>
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
}
