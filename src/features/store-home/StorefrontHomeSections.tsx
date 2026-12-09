import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useMemo, useRef, useState } from 'react';
import {
  FaWhatsapp,
} from 'react-icons/fa6';
import {
  LuArrowRight,
  LuCheck,
  LuMapPin,
  LuPlus,
  LuTag,
} from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { BrandRail } from '../../animations/BrandRail';
import { ensureGsapSetup } from '../../animations/gsap.setup';
import {
  ExpandingCtaWrapper,
  ScrubTextFill,
} from '../../animations/HomeKinetic';
import { RevealGroup } from '../../animations/Reveal';
import { StickySteps } from '../../animations/StickySteps';
import { BrandLogoMark } from '../../components/icons/BrandLogoMark';
import { CategoryIcon } from '../../components/icons/CategoryIcon';
import { Container } from '../../components/layout/Container';
import { ProductImage } from '../../components/ui/ProductImage';
import { BRAND_CONFIG } from '../../config/brand.config';
import { MOTION_TOKENS } from '../../config/motion.config';
import {
  getPublicAvailability,
  isPromotionActive,
  resolvePrice,
} from '../../domain/pricing';
import type { Product } from '../../domain/types';
import { useQuote } from '../../hooks/useQuote';
import { useStorePaths } from '../../hooks/useStorePaths';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { cn } from '../../utils/cn';
import { formatARS } from '../../utils/format';
import { OfferCard } from '../offers/OfferCard';
import { StoreLocationMap } from './StoreLocationMap';

const BENTO_COVER_BY_SLUG: Record<string, string> = {
  'herramientas-electricas': BRAND_CONFIG.images.heroTools,
  'herramientas-manuales': BRAND_CONFIG.images.heroWorkshopWall,
  'accesorios-herramientas': BRAND_CONFIG.images.angleGrinder,
  'tornilleria-fijaciones': BRAND_CONFIG.images.fastenersKit,
  albanileria: BRAND_CONFIG.images.heroStore,
  seguridad: BRAND_CONFIG.images.heroKit,
};

/**
 * Categorías principales en composición Bento asimétrica con GSAP Bento Grid Stagger + Clip Reveal.
 */
export function CategoryIndex() {
  const paths = useStorePaths();
  const categories = useCatalogStore((s) => s.categories);
  const products = useCatalogStore((s) => s.products);

  const gridRef = useRef<HTMLDivElement>(null);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      if (p.published) {
        map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
      }
    });
    return map;
  }, [products]);

  const featuredCategories = useMemo(() => {
    const preferredOrder = [
      'herramientas-electricas',
      'herramientas-manuales',
      'accesorios-herramientas',
      'tornilleria-fijaciones',
      'albanileria',
      'seguridad',
    ];
    const picked = preferredOrder
      .map((id) => activeCategories.find((c) => c.id === id || c.slug === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    if (picked.length < 6) {
      const pickedIds = new Set(picked.map((p) => p.id));
      for (const c of activeCategories) {
        if (picked.length >= 6) break;
        if (!pickedIds.has(c.id)) picked.push(c);
      }
    }
    return picked;
  }, [activeCategories]);

  const remainingCategories = useMemo(() => {
    const used = new Set(featuredCategories.map((c) => c.id));
    return activeCategories.filter((c) => !used.has(c.id));
  }, [activeCategories, featuredCategories]);

  // 4. GSAP Bento Grid Stagger + 2. Clip Reveal
  useGSAP(
    () => {
      ensureGsapSetup();
      const grid = gridRef.current;
      if (!grid) return;

      const cards = gsap.utils.toArray<HTMLElement>('[data-bento-card]', grid);
      if (cards.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        gsap.set(cards, { opacity: 1, scale: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          cards,
          { opacity: 0, scale: 0.94, y: 26, clipPath: 'inset(8% 0% 0% 0%)' },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.7,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,clipPath',
            scrollTrigger: {
              trigger: grid,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: gridRef, dependencies: [featuredCategories.length] }
  );

  if (activeCategories.length === 0) return null;

  const spanClasses = [
    'md:col-span-2 lg:col-span-6 lg:row-span-2 min-h-[340px] lg:min-h-[470px]',
    'md:col-span-2 lg:col-span-6 min-h-[225px]',
    'lg:col-span-3 min-h-[225px]',
    'lg:col-span-3 min-h-[225px]',
    'lg:col-span-4 min-h-[210px]',
    'md:col-span-2 lg:col-span-8 min-h-[210px]',
  ];

  return (
    <section
      aria-label="Categorías principales"
      className="py-14 md:py-20 bg-[#F3F3F3] text-[#111111] border-b border-[#E2E2E2]"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] font-bold text-[#111111] inline-block bg-[#FFC900] px-2.5 py-1 rounded-sm">
              Categorías principales
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[#111111] mt-3">
              Todo el abastecimiento por rubro
            </h2>
          </div>

          <Link
            to={paths.products}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-md border border-[#111111] bg-[#FFFFFF] text-xs font-bold uppercase tracking-wide text-[#111111] hover:bg-[#111111] hover:text-[#FFC900] transition-colors whitespace-nowrap"
          >
            <span>Explorar catálogo</span>
            <LuArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {/* Grid Bento asimétrico */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
          {featuredCategories.map((cat, idx) => {
            const cover =
              BENTO_COVER_BY_SLUG[cat.slug] ??
              cat.imageSrc ??
              BRAND_CONFIG.images.heroKit;
            const count = counts.get(cat.id) ?? 0;

            return (
              <Link
                key={cat.id}
                data-bento-card
                to={paths.category(cat.slug)}
                className={cn(
                  'group relative rounded-xl overflow-hidden border border-[#111111]/15 bg-[#111111] flex flex-col justify-between p-5 sm:p-6 shadow-xs transition-shadow duration-300 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-[#111111]',
                  spanClasses[idx] ?? 'lg:col-span-4 min-h-[220px]'
                )}
              >
                <img
                  src={cover}
                  alt={cat.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Scrim oscuro progresivo para contraste AA */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/45 to-[#111111]/25 group-hover:via-[#111111]/35 transition-colors"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 bg-[#FFC900] text-[#111111] font-mono text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-sm tabular-nums">
                    {count} {count === 1 ? 'artículo' : 'artículos'}
                  </span>
                  <span className="w-9 h-9 rounded-full bg-[#FFFFFF]/15 backdrop-blur-xs text-[#FFFFFF] inline-flex items-center justify-center group-hover:bg-[#FFC900] group-hover:text-[#111111] transition-colors">
                    <LuArrowRight
                      size={16}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>

                <div className="relative z-10 mt-auto pt-8">
                  <h3
                    className={cn(
                      'font-display font-black text-[#FFFFFF] tracking-tight leading-tight group-hover:text-[#FFC900] transition-colors',
                      idx === 0 ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
                    )}
                  >
                    {cat.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E4E4E7] mt-1.5 line-clamp-2 max-w-md">
                    {cat.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Otros rubros activos en tira compacta */}
        {remainingCategories.length > 0 && (
          <div className="mt-6 pt-6 border-t border-[#DCDCDC]">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#56585E] mb-3">
              Más rubros disponibles en tienda
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {remainingCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={paths.category(cat.slug)}
                  className="group flex items-center gap-2.5 rounded-lg border border-[#E2E2E2] bg-[#FFFFFF] px-3 py-2.5 hover:border-[#111111] hover:bg-[#FFC900]/20 transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#FFC900] text-[#111111] flex items-center justify-center shrink-0">
                    <CategoryIcon iconKey={cat.iconKey} size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111111] truncate">{cat.name}</p>
                    <p className="font-mono text-[10px] text-[#56585E] tabular-nums">
                      {counts.get(cat.id) ?? 0} ítems
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

function CampaignProductRow({
  product,
  brandName,
  protagonist = false,
}: {
  product: Product;
  brandName?: string;
  protagonist?: boolean;
}) {
  const paths = useStorePaths();
  const promotions = useCatalogStore((s) => s.promotions);
  const payment = useSettingsStore((s) => s.settings?.payment);
  const { addProductToQuote } = useQuote();
  const [justAdded, setJustAdded] = useState(false);

  const price = useMemo(
    () => resolvePrice(product, promotions, payment ?? {}),
    [payment, product, promotions]
  );
  const avail = getPublicAvailability(product);
  const isOut = avail === 'out_of_stock';
  const mainPrice = price.sale ?? price.regular;

  const handleAdd = () => {
    addProductToQuote(product, 1, mainPrice);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  if (protagonist) {
    return (
      <article className="rounded-xl bg-[#FFFFFF] text-[#111111] border-2 border-[#FFC900] overflow-hidden shadow-2xl">
        <Link
          to={paths.product(product.slug)}
          className="group block relative bg-[#F3F3F3] border-b border-[#E2E2E2]"
        >
          <ProductImage
            src={product.images[0]?.src}
            alt={product.images[0]?.alt ?? product.name}
            visualType={product.images[0]?.visualType}
            priority
            className="aspect-[4/3] bg-[#F3F3F3]"
            imgClassName="p-5 group-hover:scale-[1.04]"
          />
          {price.discountPercent && (
            <span className="absolute top-3.5 left-3.5 bg-[#FFC900] text-[#111111] font-mono text-xs font-black uppercase px-3 py-1.5 rounded-sm shadow-sm">
              -{price.discountPercent}% OFF
            </span>
          )}
          <span className="absolute top-3.5 right-3.5 bg-[#111111] text-[#FFFFFF] font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-sm">
            Producto protagonista
          </span>
        </Link>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#56585E]">
            <span className="uppercase font-bold text-[#111111]">
              {brandName ?? 'Línea Profesional'}
            </span>
            {product.model && <span>{product.model}</span>}
          </div>

          <Link to={paths.product(product.slug)} className="block group">
            <h3 className="font-display text-xl sm:text-2xl font-black text-[#111111] leading-tight group-hover:underline">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs sm:text-sm text-[#56585E] line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          <div className="pt-2 border-t border-[#E2E2E2] flex flex-wrap items-baseline gap-3">
            {mainPrice ? (
              <>
                <span className="font-display text-2xl sm:text-3xl font-black text-[#111111] tabular-nums">
                  {formatARS(mainPrice)}
                </span>
                {price.sale && price.regular && (
                  <span className="font-mono text-sm text-[#56585E] line-through tabular-nums">
                    {formatARS(price.regular)}
                  </span>
                )}
              </>
            ) : (
              <span className="font-mono text-sm font-bold text-[#111111]">
                Consultar precio de referencia
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleAdd}
              disabled={isOut}
              className={cn(
                'flex-1 min-w-[190px] inline-flex items-center justify-center gap-2 h-11 px-4 rounded-md text-xs font-black uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-45',
                justAdded
                  ? 'bg-[#16A34A] text-[#FFFFFF]'
                  : 'bg-[#FFC900] text-[#111111] hover:bg-[#111111] hover:text-[#FFC900]'
              )}
            >
              {justAdded ? (
                <>
                  <LuCheck size={15} aria-hidden="true" />
                  <span>Agregado al presupuesto</span>
                </>
              ) : (
                <>
                  <LuPlus size={15} aria-hidden="true" />
                  <span>Agregar al presupuesto</span>
                </>
              )}
            </button>

            <Link
              to={paths.product(product.slug)}
              className="h-11 px-4 rounded-md border border-[#111111] text-xs font-bold text-[#111111] inline-flex items-center justify-center hover:bg-[#F3F3F3] transition-colors whitespace-nowrap"
            >
              Ver ficha
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      data-campaign-card
      className="group rounded-xl bg-[#FFFFFF] text-[#111111] border border-white/15 overflow-hidden p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 items-stretch hover:border-[#FFC900] transition-colors"
    >
      <Link
        to={paths.product(product.slug)}
        className="relative w-full sm:w-44 aspect-square sm:aspect-[4/3] rounded-lg overflow-hidden bg-[#F3F3F3] shrink-0"
      >
        <ProductImage
          src={product.images[0]?.src}
          alt={product.images[0]?.alt ?? product.name}
          visualType={product.images[0]?.visualType}
          className="w-full h-full bg-[#F3F3F3]"
          imgClassName="p-2.5 group-hover:scale-105"
        />
        {price.discountPercent && (
          <span className="absolute top-2 left-2 bg-[#FFC900] text-[#111111] font-mono text-[11px] font-black px-2 py-0.5 rounded-sm">
            -{price.discountPercent}%
          </span>
        )}
      </Link>

      <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#56585E]">
            {brandName && <span className="uppercase font-bold text-[#111111]">{brandName}</span>}
            {brandName && product.model && <span aria-hidden="true">·</span>}
            {product.model && <span>{product.model}</span>}
          </div>

          <Link to={paths.product(product.slug)} className="block mt-1">
            <h3 className="font-display text-base sm:text-lg font-bold text-[#111111] leading-snug group-hover:underline line-clamp-2">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-[#56585E] mt-1.5 line-clamp-2">
            {product.description}
          </p>
        </div>

        <div className="pt-2 border-t border-[#E2E2E2] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            {mainPrice ? (
              <>
                <span className="font-mono text-lg font-black text-[#111111] tabular-nums">
                  {formatARS(mainPrice)}
                </span>
                {price.sale && price.regular && (
                  <span className="font-mono text-xs text-[#56585E] line-through tabular-nums">
                    {formatARS(price.regular)}
                  </span>
                )}
              </>
            ) : (
              <span className="font-mono text-xs font-bold text-[#111111]">
                Consultar precio
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={isOut}
            className={cn(
              'inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md text-xs font-bold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40',
              justAdded
                ? 'bg-[#16A34A] text-[#FFFFFF]'
                : 'bg-[#111111] text-[#FFFFFF] hover:bg-[#FFC900] hover:text-[#111111]'
            )}
          >
            {justAdded ? (
              <>
                <LuCheck size={14} aria-hidden="true" />
                <span>Agregado</span>
              </>
            ) : (
              <>
                <LuPlus size={14} aria-hidden="true" />
                <span>Presupuesto</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * 5. Campaña de Productos Destacados (Sticky Split Layout con GSAP).
 * Contenido fijo a la izquierda y productos que avanzan a la derecha.
 */
export function FeaturedTabs() {
  const paths = useStorePaths();
  const products = useCatalogStore((s) => s.products);
  const brands = useCatalogStore((s) => s.brands);

  const rightListRef = useRef<HTMLDivElement>(null);

  const brandMap = useMemo(() => new Map(brands.map((b) => [b.id, b.name])), [brands]);

  const campaignProducts = useMemo(() => {
    const published = products.filter((p) => p.published);
    const featured = published.filter((p) => p.featured);
    const rest = published.filter((p) => !p.featured);
    return [...featured, ...rest].slice(0, 5);
  }, [products]);

  const protagonistProduct = campaignProducts[0];
  const secondaryProducts = campaignProducts.slice(1, 5);

  useGSAP(
    () => {
      ensureGsapSetup();
      const rightCol = rightListRef.current;
      if (!rightCol) return;

      const cards = gsap.utils.toArray<HTMLElement>('[data-campaign-card]', rightCol);
      if (cards.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        gsap.set(cards, { opacity: 1, y: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 32 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: card,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: rightListRef, dependencies: [secondaryProducts.length] }
  );

  if (!protagonistProduct) return null;

  return (
    <section
      aria-label="Campaña de productos destacados"
      className="py-16 md:py-24 bg-[#111111] text-[#FFFFFF]"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Columna izquierda fija (Sticky Split Layout) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-extrabold uppercase tracking-[0.16em] text-[#111111] bg-[#FFC900] px-2.5 py-1 rounded-sm">
                Campaña destacada
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[#FFFFFF] mt-3 leading-[1.04]">
                Herramientas que definen el ritmo de obra
              </h2>
              <p className="text-sm text-[#D4D4D8] mt-3 leading-relaxed">
                Selección editorial de equipos y consumibles clave. Sumalos directo a tu lista para cotizar stock y condiciones reales.
              </p>
            </div>

            <CampaignProductRow
              product={protagonistProduct}
              brandName={
                protagonistProduct.brandId
                  ? brandMap.get(protagonistProduct.brandId)
                  : undefined
              }
              protagonist
            />
          </div>

          {/* Columna derecha que avanza al hacer scroll */}
          <div ref={rightListRef} className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <span className="font-mono text-xs uppercase tracking-widest text-[#FFC900]">
                Complementos de campaña ({secondaryProducts.length})
              </span>
              <Link
                to={paths.products}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFFFFF] hover:text-[#FFC900] transition-colors"
              >
                <span>Ver todo el catálogo</span>
                <LuArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {secondaryProducts.map((product) => (
              <CampaignProductRow
                key={product.id}
                product={product}
                brandName={product.brandId ? brandMap.get(product.brandId) : undefined}
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

/**
 * Sección comercial de Ofertas Destacadas con amarillo (#FFC900) como protagonista.
 */
export function OffersBand() {
  const paths = useStorePaths();
  const products = useCatalogStore((s) => s.products);
  const brands = useCatalogStore((s) => s.brands);
  const promotions = useCatalogStore((s) => s.promotions);
  const payment = useSettingsStore((s) => s.settings?.payment);

  const brandMap = useMemo(() => new Map(brands.map((b) => [b.id, b.name])), [brands]);
  const activePromos = useMemo(() => promotions.filter((p) => isPromotionActive(p)), [promotions]);

  const offerItems = useMemo(() => {
    const now = new Date();
    return products
      .filter((p) => p.published)
      .map((p) => ({
        product: p,
        price: resolvePrice(p, promotions, payment ?? {}, now),
      }))
      .filter((item) => Boolean(item.price.discountPercent))
      .sort((a, b) => (b.price.discountPercent ?? 0) - (a.price.discountPercent ?? 0))
      .slice(0, 8);
  }, [payment, products, promotions]);

  if (offerItems.length === 0) return null;

  return (
    <section
      aria-label="Ofertas destacadas"
      className="py-16 md:py-24 bg-[#FFC900] text-[#111111] border-y-4 border-[#111111]"
    >
      <Container>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 bg-[#111111] text-[#FFC900] px-3 py-1 rounded-sm font-mono text-xs font-extrabold uppercase tracking-[0.16em]">
              <LuTag size={13} aria-hidden="true" />
              <span>{activePromos[0]?.title ?? 'Promociones activas'}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight uppercase text-[#111111] leading-[0.98]">
              Ofertas destacadas
            </h2>
            <p className="text-sm sm:text-base text-[#111111]/85 font-medium">
              Precios promocionales vigentes calculados sobre lista regular
              {payment?.transferDiscountPercent
                ? `, con ${payment.transferDiscountPercent}% OFF por transferencia`
                : ''}
              {payment?.installments?.count
                ? ` y hasta ${payment.installments.count} cuotas${payment.installments.interestFree ? ' sin interés' : ''}`
                : ''}.
            </p>
          </div>

          <Link
            to={paths.offers}
            className="inline-flex items-center gap-2 h-12 px-6 rounded-md bg-[#111111] text-[#FFFFFF] text-sm font-black uppercase tracking-wide hover:bg-[#FFFFFF] hover:text-[#111111] transition-colors whitespace-nowrap self-start md:self-auto"
          >
            <span>Ver todas las ofertas</span>
            <LuArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <RevealGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {offerItems.map(({ product, price }) => (
            <OfferCard
              key={product.id}
              product={product}
              price={price}
              brandName={product.brandId ? brandMap.get(product.brandId) : undefined}
            />
          ))}
        </RevealGroup>
      </Container>
    </section>
  );
}

/**
 * 7. Scrub Text Fill — Manifiesto editorial de ferretería que se ilumina al hacer scroll.
 */
export function ScrubManifestoBand() {
  return (
    <section
      aria-label="Propuesta comercial de Ferretería PUNTO FIRME"
      className="py-16 md:py-24 bg-[#FFFFFF] text-[#111111] border-b border-[#E2E2E2]"
    >
      <Container className="max-w-5xl">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#56585E] mb-4">
          Estándar industrial · Mostrador y obra
        </p>
        <ScrubTextFill
          text="Equipamos talleres, obras y hogares con stock real, marcas líderes, precios transparentes y presupuestos por WhatsApp en minutos."
          highlightWords={['stock', 'real,', 'marcas', 'presupuestos']}
          className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-[1.12] text-[#111111]"
        />
      </Container>
    </section>
  );
}

/**
 * Tira horizontal limpia de logotipos de marcas de referencia (estilo catálogo oficial).
 */
export function BrandRailSection() {
  const paths = useStorePaths();
  const brands = useCatalogStore((s) => s.brands);
  const showBrands = useSettingsStore((s) => s.settings?.showBrands ?? true);

  if (!showBrands || brands.length === 0) return null;

  return (
    <section
      aria-label="Marcas de referencia"
      className="py-10 md:py-14 border-y border-[#E2E2E2] bg-[#F7F7F8] text-[#111111]"
    >
      <Container className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#111111] bg-[#FFC900] px-2.5 py-1 rounded-sm">
              Marcas destacadas
            </p>
            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#111111] hidden sm:block">
              Líneas y fabricantes disponibles
            </h2>
          </div>
          <Link
            to={paths.brands}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#111111] hover:underline underline-offset-4"
          >
            <span>Ver todas las marcas</span>
            <LuArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </Container>

      <div className="bg-[#FFFFFF] border-y border-[#ECECEE] py-7 sm:py-9">
        <BrandRail className="px-4 sm:px-8 lg:px-12">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              to={paths.brand(brand.slug)}
              aria-label={`Ver productos de ${brand.name}`}
              draggable={false}
              className="group shrink-0 inline-flex items-center justify-center px-3 py-2 opacity-85 hover:opacity-100 hover:scale-105 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#111111] rounded-md"
            >
              <BrandLogoMark brand={brand} />
            </Link>
          ))}
        </BrandRail>
      </div>
    </section>
  );
}

/**
 * Galería GSAP horizontal full-bleed (Cómo pedir presupuesto).
 */
export function QuoteHowItWorks() {
  const paths = useStorePaths();

  return (
    <StickySteps
      eyebrow="Cómo pedir presupuesto"
      title={
        <>
          Simple para el cliente. <span className="text-[#FFC900]">Ordenado para tu local.</span>
        </>
      }
      steps={[
        {
          number: '01',
          title: 'Elegí el producto',
          description:
            'Explorá el catálogo, agregá herramientas a tu lista de presupuesto o consultá un artículo puntual.',
          imageSrc: BRAND_CONFIG.images.heroTools,
          imageAlt: 'Selección de rotomartillos y taladros inalámbricos',
          tag: 'Catálogo',
        },
        {
          number: '02',
          title: 'Confirmamos los detalles',
          description:
            'El comercio verifica stock real, precio vigente y opciones de pago antes de cerrar el pedido.',
          imageSrc: BRAND_CONFIG.images.heroStore,
          imageAlt: 'Salón comercial de ferretería con stock por rubro',
          tag: 'Mostrador',
        },
        {
          number: '03',
          title: 'Retirá o coordiná la entrega',
          description:
            'Retiro en mostrador o envío a obra únicamente según las modalidades reales habilitadas.',
          imageSrc: BRAND_CONFIG.images.heroWorkshopWall,
          imageAlt: 'Herramientas manuales listas para entrega o retiro',
          tag: 'Entrega',
        },
      ]}
      cta={
        <Link
          to={paths.quote}
          className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-[#FFC900] text-[#111111] text-sm font-black hover:bg-[#FFFFFF] transition-colors shadow-lg"
        >
          <span>Armar mi presupuesto</span>
          <LuArrowRight size={16} strokeWidth={2} aria-hidden="true" />
        </Link>
      }
    />
  );
}

/**
 * Bloque de ubicación del comercio demostrativo.
 */
export function LocationBlock() {
  const paths = useStorePaths();
  const settings = useSettingsStore((s) => s.settings);
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp,
    `Hola ${settings?.displayName ?? 'Ferretería PUNTO FIRME'}, quisiera consultar horarios y dirección (demo).`
  );

  return (
    <section className="py-16 md:py-20 bg-[#FFFFFF] text-[#111111] border-b border-[#E2E2E2]">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#111111] inline-block bg-[#FFC900] px-2.5 py-1 rounded-sm">
                Dónde estamos
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[#111111] mt-3">
                Visitá el local demostrativo
              </h2>
              <p className="text-sm text-[#56585E] mt-3 leading-relaxed">
                {settings?.directionsNote ??
                  'Ubicación de ejemplo editable desde el panel administrativo.'}
              </p>
            </div>

            <dl className="divide-y divide-[#E2E2E2] border-y border-[#E2E2E2] text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#56585E]">Dirección</dt>
                <dd className="font-semibold text-[#111111] text-right">
                  {settings?.address ?? 'Ejemplo'}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#56585E]">Localidad</dt>
                <dd className="text-[#111111] text-right">
                  {[settings?.city, settings?.province].filter(Boolean).join(', ')}
                </dd>
              </div>
              {settings?.hours.map((h) => (
                <div key={h.days} className="py-3 flex justify-between gap-4">
                  <dt className="text-[#56585E]">{h.days}</dt>
                  <dd className="font-mono text-[#111111] text-right tabular-nums">
                    {h.closed ? 'Cerrado' : `${h.open} – ${h.close}`}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-md bg-[#16A34A] text-[#FFFFFF] text-sm font-bold hover:opacity-90 transition-opacity"
              >
                <FaWhatsapp size={17} aria-hidden="true" />
                <span>Escribir por WhatsApp</span>
              </a>
              <Link
                to={paths.location}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-md border border-[#111111] bg-[#FFFFFF] text-[#111111] text-sm font-bold hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors"
              >
                <LuMapPin size={16} aria-hidden="true" />
                <span>Ver indicaciones</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <DemoMapPreview
              mapEmbedUrl={settings?.mapEmbedUrl}
              address={settings?.address}
              city={settings?.city}
              province={settings?.province}
              displayName={settings?.displayName}
              directionsNote={settings?.directionsNote}
              hoursLabel={
                settings?.hours?.[0]
                  ? `${settings.hours[0].days}: ${settings.hours[0].open} – ${settings.hours[0].close}`
                  : undefined
              }
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

/**
 * 8. Sección Comercial de Cierre — Expanding Final CTA.
 * Se expande progresivamente en escala al entrar en viewport.
 */
export function ExpandingFinalCta() {
  const paths = useStorePaths();
  const settings = useSettingsStore((s) => s.settings);
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp,
    `Hola ${settings?.displayName ?? 'Ferretería PUNTO FIRME'}, quiero armar un presupuesto para mi próximo proyecto.`
  );

  return (
    <section
      aria-label="Cierre comercial"
      className="py-12 md:py-16 bg-[#F3F3F3] text-[#FFFFFF] overflow-hidden"
    >
      <Container>
        <ExpandingCtaWrapper className="relative overflow-hidden bg-[#111111] border-2 border-[#111111] shadow-2xl">
          <img
            src={BRAND_CONFIG.images.heroWorkshopWall}
            alt="Taller industrial equipado con herramientas manuales y eléctricas"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/88 to-[#111111]/65"
          />

          <div className="relative z-10 px-6 sm:px-12 lg:px-16 py-14 sm:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <span className="inline-block font-mono text-xs font-extrabold uppercase tracking-[0.18em] bg-[#FFC900] text-[#111111] px-3 py-1 rounded-sm">
                Cotizá tu lista completa
              </span>
              <h2 className="font-display font-black uppercase tracking-[-0.03em] leading-[0.96] text-[clamp(2.25rem,5vw,4.25rem)] text-[#FFFFFF]">
                EL PRÓXIMO PROYECTO{' '}
                <span className="text-[#FFC900]">EMPIEZA ACÁ.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#D4D4D8] max-w-xl leading-relaxed">
                Sumá herramientas, fijaciones o insumos al cotizador online y recibí la confirmación directa desde nuestro mostrador.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                to={paths.quote}
                className="group inline-flex items-center gap-2.5 h-13 px-7 rounded-md bg-[#FFC900] text-[#111111] text-sm font-black uppercase tracking-wide hover:bg-[#FFFFFF] transition-colors shadow-xl whitespace-nowrap"
              >
                <span>ARMAR PRESUPUESTO</span>
                <LuArrowRight
                  size={17}
                  strokeWidth={2.5}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-13 px-6 rounded-md border border-white/25 bg-white/10 backdrop-blur-xs text-[#FFFFFF] text-sm font-bold hover:border-[#FFC900] hover:text-[#FFC900] transition-colors whitespace-nowrap"
              >
                <FaWhatsapp size={17} aria-hidden="true" />
                <span>WhatsApp directo</span>
              </a>
            </div>
          </div>
        </ExpandingCtaWrapper>
      </Container>
    </section>
  );
}

export function DemoMapPreview({
  mapEmbedUrl,
  address,
  city,
  province,
  displayName,
  directionsNote,
  hoursLabel,
}: {
  mapEmbedUrl?: string;
  address?: string;
  city?: string;
  province?: string;
  displayName?: string;
  directionsNote?: string;
  hoursLabel?: string;
}) {
  return (
    <StoreLocationMap
      mapEmbedUrl={mapEmbedUrl}
      address={address}
      city={city}
      province={province}
      displayName={displayName}
      directionsNote={directionsNote}
      hoursLabel={hoursLabel}
    />
  );
}
