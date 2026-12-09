import { useMemo, useState } from 'react';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Container } from '../../components/layout/Container';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Select';
import { isPromotionActive, resolvePrice } from '../../domain/pricing';
import { OfferCard } from '../../features/offers/OfferCard';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useStorePaths } from '../../hooks/useStorePaths';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatDateShort } from '../../utils/format';

export default function OffersPage() {
  const paths = useStorePaths();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const promotions = useCatalogStore((s) => s.promotions);
  const settings = useSettingsStore((s) => s.settings);

  const [catFilter, setCatFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [minDiscount, setMinDiscount] = useState(0);

  useDocumentTitle({
    title: 'Ofertas y promociones — Ferretería PUNTO FIRME (demo)',
    description: 'Promociones activas de demostración con precios de referencia.',
    noindex: true,
  });

  const activePromotions = useMemo(
    () => promotions.filter((p) => isPromotionActive(p)),
    [promotions]
  );

  const highlightedPromo = activePromotions.find((p) => p.highlighted) ?? activePromotions[0];

  const brandMap = useMemo(() => new Map(brands.map((b) => [b.id, b.name])), [brands]);

  const offerItems = useMemo(() => {
    const now = new Date();
    return products
      .filter((p) => p.published)
      .map((p) => ({
        product: p,
        price: resolvePrice(p, promotions, settings?.payment ?? {}, now),
      }))
      .filter(({ product, price }) => {
        if (!price.discountPercent) return false;
        if (catFilter && product.categoryId !== catFilter) return false;
        if (brandFilter && product.brandId !== brandFilter) return false;
        if (minDiscount > 0 && price.discountPercent < minDiscount) return false;
        return true;
      })
      .sort((a, b) => (b.price.discountPercent ?? 0) - (a.price.discountPercent ?? 0));
  }, [brandFilter, catFilter, minDiscount, products, promotions, settings?.payment]);

  return (
    <div className="py-8 md:py-12">
      <Container>
        <Breadcrumbs items={[{ label: 'Inicio', to: paths.home }, { label: 'Ofertas' }]} />

        <div className="pb-6 border-b border-line flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-label-mono text-accent-ink">Promociones demostrativas</p>
            <h1 className="text-h1 text-ink mt-1">Ofertas vigentes</h1>
          </div>
          <p className="font-mono text-xs text-muted tabular-nums">
            {offerItems.length} {offerItems.length === 1 ? 'producto en oferta' : 'productos en oferta'}
          </p>
        </div>

        {highlightedPromo && (
          <div className="mt-6 rounded-xl bg-ink text-paper p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <span className="text-label-mono text-accent">
                Campaña destacada · Hasta {formatDateShort(highlightedPromo.endAt)}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">{highlightedPromo.title}</h2>
              {highlightedPromo.description && (
                <p className="text-sm text-paper/75 max-w-2xl">{highlightedPromo.description}</p>
              )}
            </div>
            <div className="w-16 h-16 rounded-full bg-accent text-ink flex flex-col items-center justify-center font-mono shrink-0">
              <span className="text-lg font-bold leading-none">
                {highlightedPromo.discountPercent}%
              </span>
              <span className="text-[10px]">OFF</span>
            </div>
          </div>
        )}

        {/* Filtros de ofertas */}
        <div className="py-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Select
            aria-label="Filtrar por categoría"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categories
              .filter((c) => c.active)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </Select>

          {(settings?.showBrands ?? true) && (
            <Select
              aria-label="Filtrar por marca"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            >
              <option value="">Todas las marcas</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          )}

          <Select
            aria-label="Filtrar por descuento mínimo"
            value={String(minDiscount)}
            onChange={(e) => setMinDiscount(Number(e.target.value))}
          >
            <option value="0">Cualquier descuento</option>
            <option value="10">Desde 10% OFF</option>
            <option value="15">Desde 15% OFF</option>
            <option value="18">Desde 18% OFF</option>
          </Select>
        </div>

        {offerItems.length === 0 ? (
          <EmptyState
            title="No hay ofertas activas con esos criterios"
            description="Podés limpiar los filtros o activar nuevas promociones desde el panel administrativo (/demo/admin/ofertas)."
            actionLabel="Ver todo el catálogo"
            onAction={() => {
              window.location.href = paths.products;
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {offerItems.map(({ product, price }) => (
              <OfferCard
                key={product.id}
                product={product}
                price={price}
                brandName={product.brandId ? brandMap.get(product.brandId) : undefined}
              />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
