import { useMemo } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import { LuArrowRight, LuSearch, LuSparkles, LuTag } from 'react-icons/lu';
import { Link, useParams } from 'react-router-dom';
import { CategoryIcon } from '../../components/icons/CategoryIcon';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Container } from '../../components/layout/Container';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Select';
import { getCategoryExperience } from '../../data/categoryExperiences';
import { resolvePrice } from '../../domain/pricing';
import { ProductCard } from '../../features/catalog/ProductCard';
import { ActiveFilterChips, ProductFilters } from '../../features/catalog/ProductFilters';
import { useCatalogQuery, type CatalogSort } from '../../hooks/useCatalogQuery';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useStorePaths } from '../../hooks/useStorePaths';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { cn } from '../../utils/cn';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const paths = useStorePaths();
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const products = useCatalogStore((s) => s.products);
  const promotions = useCatalogStore((s) => s.promotions);
  const settings = useSettingsStore((s) => s.settings);
  const showBrands = settings?.showBrands ?? true;

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const category = activeCategories.find((c) => c.slug === slug);
  const subcategories = useMemo(
    () => (category ? activeCategories.filter((c) => c.parentId === category.id) : []),
    [activeCategories, category]
  );

  const { filters, items, totalCount, hasMore, loadMore, updateParam, clearAllFilters } =
    useCatalogQuery({ fixedCategoryId: category?.id ?? '__missing__' });

  useDocumentTitle({
    title: category
      ? `${category.name} — Ferretería PUNTO FIRME`
      : 'Categoría no encontrada — PUNTO FIRME',
    description: category?.description,
    noindex: true,
  });

  const brandMap = useMemo(() => new Map(brands.map((b) => [b.id, b.name])), [brands]);

  const relatedBrands = useMemo(() => {
    if (!category || !showBrands) return [];
    const ids = new Set<string>();
    products.forEach((p) => {
      if (p.published && p.categoryId === category.id && p.brandId) {
        ids.add(p.brandId);
      }
    });
    return brands.filter((b) => ids.has(b.id));
  }, [brands, category, products, showBrands]);

  // Productos destacados u en oferta dentro de esta categoría para su mini-Home superior
  const spotlightInCategory = useMemo(() => {
    if (!category) return [];
    const now = new Date();
    const inCat = products
      .filter((p) => p.published && p.categoryId === category.id)
      .map((product) => ({
        product,
        price: resolvePrice(product, promotions, settings?.payment ?? {}, now),
        brandName: product.brandId ? brandMap.get(product.brandId) : undefined,
      }));

    const prioritized = inCat.sort((a, b) => {
      const scoreA = (a.product.featured ? 2 : 0) + (a.price.discountPercent ? 1 : 0);
      const scoreB = (b.product.featured ? 2 : 0) + (b.price.discountPercent ? 1 : 0);
      return scoreB - scoreA;
    });

    return prioritized.slice(0, 3);
  }, [brandMap, category, products, promotions, settings?.payment]);

  const hasOffersInCategory = useMemo(
    () => spotlightInCategory.some((item) => Boolean(item.price.discountPercent)),
    [spotlightInCategory]
  );

  if (!category) {
    return (
      <div className="py-16">
        <Container>
          <EmptyState
            title="Categoría no encontrada"
            description="La categoría que buscás no existe o fue desactivada en el panel administrativo."
            actionLabel="Explorar todas las categorías"
            onAction={() => {
              window.location.href = paths.products;
            }}
          />
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {activeCategories.slice(0, 4).map((c) => (
              <Link
                key={c.id}
                to={paths.category(c.slug)}
                className="p-3 rounded-lg border border-line bg-surface text-xs font-medium text-ink hover:border-ink text-center"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </Container>
      </div>
    );
  }

  const experience = getCategoryExperience(
    category.slug,
    category.name,
    category.description,
    category.imageSrc
  );

  const whatsappCategoryUrl = buildWhatsAppUrl(
    settings?.whatsapp,
    `Hola ${settings?.displayName ?? 'Ferretería PUNTO FIRME'}, quisiera asesoramiento y presupuesto sobre ${category.name}.`
  );

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      {/* Tira rápida de cambio entre departamentos */}
      <div className="border-b border-[#E2E2E2] bg-[#F3F3F3]">
        <Container className="py-2.5">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {activeCategories.map((cat) => {
              const isCurrent = cat.id === category.id;
              return (
                <Link
                  key={cat.id}
                  to={paths.category(cat.slug)}
                  className={cn(
                    'inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors',
                    isCurrent
                      ? 'bg-[#111111] text-[#FFC900]'
                      : 'bg-[#FFFFFF] text-[#111111] border border-[#E2E2E2] hover:border-[#111111]'
                  )}
                >
                  <CategoryIcon iconKey={cat.iconKey} size={13} />
                  <span>{cat.name}</span>
                </Link>
              );
            })}
          </div>
        </Container>
      </div>

      {/* Hero personalizado para la categoría */}
      <section className="relative overflow-hidden bg-[#111111] text-[#FFFFFF] border-b-4 border-[#FFC900]">
        <img
          src={experience.heroImage}
          alt={experience.heroAlt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#111111]/95 via-[#111111]/82 to-[#111111]/55"
        />

        <Container className="relative z-10 py-8 sm:py-12 lg:py-14 space-y-6">
          <div className="text-white/75 [&_a]:text-white/80 [&_a:hover]:text-[#FFC900] [&_span]:text-white/60">
            <Breadcrumbs
              items={[
                { label: 'Inicio', to: paths.home },
                { label: 'Productos', to: paths.products },
                { label: category.name },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2.5 bg-[#FFC900] text-[#111111] px-3 py-1.5 rounded-sm font-mono text-[11px] font-black uppercase tracking-[0.16em]">
                <CategoryIcon iconKey={category.iconKey} size={14} />
                <span>{experience.eyebrow}</span>
              </div>

              <h1 className="font-display font-black tracking-tight leading-[1.02] text-[clamp(1.85rem,4.5vw,3.5rem)] text-[#FFFFFF]">
                {experience.heroTitle}
              </h1>

              <p className="text-sm sm:text-base text-[#D4D4D8] max-w-2xl leading-relaxed">
                {experience.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#catalogo-categoria"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-md bg-[#FFC900] text-[#111111] text-xs font-black uppercase tracking-wide hover:bg-[#FFFFFF] transition-colors"
                >
                  <span>Explorar catálogo ({totalCount})</span>
                  <LuArrowRight size={15} aria-hidden="true" />
                </a>

                {hasOffersInCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      updateParam({ ofertas: filters.offersOnly ? null : '1' });
                      document.getElementById('catalogo-categoria')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={cn(
                      'inline-flex items-center gap-2 h-11 px-5 rounded-md border text-xs font-bold uppercase tracking-wide transition-colors cursor-pointer',
                      filters.offersOnly
                        ? 'bg-[#FFFFFF] text-[#111111] border-[#FFFFFF]'
                        : 'bg-white/10 text-[#FFFFFF] border-white/25 hover:border-[#FFC900] hover:text-[#FFC900]'
                    )}
                  >
                    <LuTag size={14} aria-hidden="true" />
                    <span>{filters.offersOnly ? 'Viendo solo ofertas' : 'Ver ofertas del rubro'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Tarjetas de aplicaciones / accesos temáticos específicos del rubro */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
              {experience.focuses.map((focus) => (
                <button
                  key={focus.label}
                  type="button"
                  onClick={() => {
                    if (focus.searchQuery) {
                      updateParam({ q: focus.searchQuery });
                    }
                    document.getElementById('catalogo-categoria')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="group text-left rounded-lg border border-white/15 bg-white/[0.06] hover:bg-[#FFC900] hover:text-[#111111] hover:border-[#FFC900] p-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold leading-tight">{focus.label}</p>
                    <p className="text-xs opacity-75 mt-0.5 truncate">{focus.detail}</p>
                  </div>
                  <span className="w-8 h-8 rounded-md bg-white/10 group-hover:bg-[#111111] group-hover:text-[#FFC900] inline-flex items-center justify-center shrink-0 transition-colors">
                    {focus.searchQuery ? <LuSearch size={14} /> : <LuArrowRight size={14} />}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Subcategorías o marcas del rubro */}
          {(subcategories.length > 0 || relatedBrands.length > 0) && (
            <div className="pt-5 border-t border-white/15 flex flex-col gap-3">
              {subcategories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {subcategories.map((sub) => (
                    <Link
                      key={sub.id}
                      to={paths.category(sub.slug)}
                      className="px-3 py-1.5 rounded-md border border-white/20 bg-white/10 text-xs font-medium text-[#FFFFFF] hover:bg-[#FFC900] hover:text-[#111111] transition-colors"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}

              {relatedBrands.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-white/65 mr-1">
                    Marcas en {category.name}:
                  </span>
                  {relatedBrands.map((b) => {
                    const active = filters.marca === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => updateParam({ marca: active ? null : b.id })}
                        className={cn(
                          'px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer',
                          active
                            ? 'bg-[#FFC900] text-[#111111]'
                            : 'bg-white/10 text-[#FFFFFF] border border-white/15 hover:border-[#FFC900]'
                        )}
                      >
                        {b.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* Sección destacada propia del rubro + consejo técnico */}
      {spotlightInCategory.length > 0 && (
        <section className="py-10 sm:py-12 bg-[#F3F3F3] border-b border-[#E2E2E2]">
          <Container className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#111111] bg-[#FFC900] px-2.5 py-1 rounded-sm">
                  <LuSparkles size={12} aria-hidden="true" />
                  <span>Selección recomendada</span>
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[#111111] mt-2">
                  Destacados en {category.name}
                </h2>
              </div>

              <a
                href={whatsappCategoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md bg-[#16A34A] text-[#FFFFFF] text-xs font-bold hover:brightness-110 transition-all self-start sm:self-auto"
              >
                <FaWhatsapp size={15} aria-hidden="true" />
                <span>Asesoramiento en {category.name}</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {spotlightInCategory.map(({ product, price, brandName }) => (
                <ProductCard
                  key={`spot-${product.id}`}
                  product={product}
                  price={price}
                  brandName={brandName}
                />
              ))}
            </div>

            {/* Franja compacta de recomendación técnica */}
            <div className="rounded-xl border border-[#111111]/15 bg-[#FFFFFF] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-display text-sm sm:text-base font-bold text-[#111111]">
                  {experience.advisorTitle}
                </p>
                <p className="text-xs sm:text-sm text-[#56585E] leading-relaxed">
                  {experience.advisorNote}
                </p>
              </div>
              <Link
                to={paths.quote}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-md bg-[#111111] text-[#FFC900] text-xs font-bold uppercase tracking-wide hover:bg-[#FFC900] hover:text-[#111111] transition-colors shrink-0"
              >
                <span>Ir al cotizador</span>
                <LuArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </section>
      )}

      {/* Catálogo completo del rubro con barra lateral fija (sin sticky que se desplace) */}
      <section id="catalogo-categoria" className="py-8 md:py-12">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-line">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
                Todos los artículos de {category.name}
              </h2>
              <p className="font-mono text-xs text-muted tabular-nums mt-0.5">
                {totalCount} {totalCount === 1 ? 'producto disponible' : 'productos disponibles'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="cat-sort" className="text-xs text-muted whitespace-nowrap">
                Ordenar por
              </label>
              <Select
                id="cat-sort"
                value={filters.sort}
                onChange={(e) => updateParam({ orden: e.target.value as CatalogSort })}
                className="w-full sm:w-48 h-10 text-xs"
              >
                <option value="relevance">Relevancia</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
                <option value="name_asc">Nombre A–Z</option>
                <option value="discount_desc">Mayor descuento</option>
              </Select>
            </div>
          </div>

          <ActiveFilterChips
            values={filters}
            fixedCategoryId={category.id}
            onUpdate={updateParam}
            onClearAll={clearAllFilters}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-3">
              <ProductFilters
                values={filters}
                fixedCategoryId={category.id}
                onUpdate={updateParam}
                onClearAll={clearAllFilters}
              />
            </div>

            <div className="lg:col-span-9">
              {items.length === 0 ? (
                <EmptyState
                  title="Sin resultados en esta categoría"
                  description="Probá limpiando los filtros aplicados para ver todos los productos del rubro."
                  actionLabel="Limpiar filtros"
                  onAction={clearAllFilters}
                />
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                    {items.map(({ product, price, brandName }) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        price={price}
                        brandName={brandName}
                        compact
                      />
                    ))}
                  </div>
                  {hasMore && (
                    <div className="mt-10 flex justify-center">
                      <Button variant="secondary" size="lg" onClick={loadMore}>
                        Cargar más
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
