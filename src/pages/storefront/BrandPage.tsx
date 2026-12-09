import { useParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Container } from '../../components/layout/Container';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Select';
import { ProductCard } from '../../features/catalog/ProductCard';
import { ProductFilters } from '../../features/catalog/ProductFilters';
import { useCatalogQuery, type CatalogSort } from '../../hooks/useCatalogQuery';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useStorePaths } from '../../hooks/useStorePaths';
import { useCatalogStore } from '../../stores/catalogStore';

export default function BrandPage() {
  const { slug } = useParams<{ slug: string }>();
  const paths = useStorePaths();
  const brands = useCatalogStore((s) => s.brands);
  const brand = brands.find((b) => b.slug === slug);

  const { filters, items, totalCount, hasMore, loadMore, updateParam, clearAllFilters } =
    useCatalogQuery({ fixedBrandId: brand?.id ?? '__missing__' });

  useDocumentTitle({
    title: brand
      ? `${brand.name} — Ferretería PUNTO FIRME (demo)`
      : 'Marca no encontrada — PUNTO FIRME (demo)',
    noindex: true,
  });

  if (!brand) {
    return (
      <div className="py-16">
        <Container>
          <EmptyState
            title="Marca no encontrada"
            description="No encontramos la marca solicitada dentro del directorio de demostración."
            actionLabel="Ver todas las marcas"
            onAction={() => {
              window.location.href = paths.brands;
            }}
          />
        </Container>
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12">
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Inicio', to: paths.home },
            { label: 'Marcas', to: paths.brands },
            { label: brand.name },
          ]}
        />

        <div className="rounded-xl border border-line bg-surface p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-label-mono text-accent-ink">Marca de referencia (demo)</p>
            <h1 className="text-h1 text-ink mt-1">{brand.name}</h1>
            {(brand.specialty || brand.description) && (
              <p className="text-sm text-muted mt-2 max-w-2xl">
                {brand.description ?? brand.specialty}
              </p>
            )}
          </div>
          <p className="font-mono text-xs text-muted tabular-nums">
            {totalCount} {totalCount === 1 ? 'producto' : 'productos'}
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 mb-4">
          <label htmlFor="brand-sort" className="text-xs text-muted">
            Ordenar por
          </label>
          <Select
            id="brand-sort"
            value={filters.sort}
            onChange={(e) => updateParam({ orden: e.target.value as CatalogSort })}
            className="w-48 h-10 text-xs"
          >
            <option value="relevance">Relevancia</option>
            <option value="price_asc">Menor precio</option>
            <option value="price_desc">Mayor precio</option>
            <option value="name_asc">Nombre A–Z</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-3">
            <ProductFilters
              values={filters}
              fixedBrandId={brand.id}
              onUpdate={updateParam}
              onClearAll={clearAllFilters}
            />
          </div>

          <div className="lg:col-span-9">
            {items.length === 0 ? (
              <EmptyState
                title="No hay productos publicados para esta marca"
                description="Podés asociar productos desde el panel administrativo."
                actionLabel="Explorar catálogo"
                onAction={() => {
                  window.location.href = paths.products;
                }}
              />
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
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
    </div>
  );
}
