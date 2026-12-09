import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Container } from '../../components/layout/Container';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Select';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';
import { ProductCard } from '../../features/catalog/ProductCard';
import { ActiveFilterChips, ProductFilters } from '../../features/catalog/ProductFilters';
import { SearchBar } from '../../features/search/SearchBar';
import { useCatalogQuery, type CatalogSort } from '../../hooks/useCatalogQuery';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useStorePaths } from '../../hooks/useStorePaths';

export default function CatalogPage() {
  const paths = useStorePaths();
  const {
    loading,
    filters,
    items,
    totalCount,
    hasMore,
    loadMore,
    updateParam,
    clearAllFilters,
  } = useCatalogQuery();

  useDocumentTitle({
    title: 'Catálogo de productos — Ferretería PUNTO FIRME (demo)',
    description: 'Explorá el catálogo de herramientas, fijaciones, electricidad y obra de la tienda demo.',
    noindex: true,
  });

  return (
    <div className="py-8 md:py-12">
      <Container>
        <Breadcrumbs items={[{ label: 'Inicio', to: paths.home }, { label: 'Productos' }]} />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-line">
          <div>
            <p className="text-label-mono text-accent-ink">Catálogo demostrativo</p>
            <h1 className="text-h1 text-ink mt-1">Todos los productos</h1>
          </div>
          <p className="font-mono text-xs text-muted tabular-nums">
            {totalCount} {totalCount === 1 ? 'resultado' : 'resultados'}
          </p>
        </div>

        {/* Barra de búsqueda y ordenamiento */}
        <div className="py-5 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex-1 max-w-md">
            <SearchBar size="sm" placeholder="Buscar por nombre, SKU, modelo o marca..." />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <label htmlFor="catalog-sort" className="text-xs text-muted whitespace-nowrap">
              Ordenar por
            </label>
            <Select
              id="catalog-sort"
              value={filters.sort}
              onChange={(e) => updateParam({ orden: e.target.value as CatalogSort })}
              className="flex-1 sm:flex-none sm:w-48 h-10 text-xs"
            >
              <option value="relevance">Relevancia</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
              <option value="name_asc">Nombre A–Z</option>
              <option value="newest">Novedades</option>
              <option value="discount_desc">Mayor descuento</option>
            </Select>
          </div>
        </div>

        <ActiveFilterChips
          values={filters}
          onUpdate={updateParam}
          onClearAll={clearAllFilters}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-2">
          <div className="lg:col-span-3">
            <ProductFilters
              values={filters}
              onUpdate={updateParam}
              onClearAll={clearAllFilters}
            />
          </div>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : items.length === 0 ? (
              <EmptyState
                title="No hay productos que coincidan con esos filtros"
                description="Probá ajustando el rango de precio, cambiando la categoría o limpiando los filtros activos."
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
                      Cargar más productos ({items.length} de {totalCount})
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
