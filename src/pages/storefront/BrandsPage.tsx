import { useMemo } from 'react';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Container } from '../../components/layout/Container';
import { BrandCard } from '../../features/catalog/BrandCard';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useStorePaths } from '../../hooks/useStorePaths';
import { useCatalogStore } from '../../stores/catalogStore';

export default function BrandsPage() {
  const paths = useStorePaths();
  const brands = useCatalogStore((s) => s.brands);
  const products = useCatalogStore((s) => s.products);

  useDocumentTitle({
    title: 'Marcas de referencia — Ferretería PUNTO FIRME (demo)',
    description: 'Directorio de marcas de referencia incluidas en el catálogo de demostración.',
    noindex: true,
  });

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      if (p.published && p.brandId) {
        map.set(p.brandId, (map.get(p.brandId) ?? 0) + 1);
      }
    });
    return map;
  }, [products]);

  const sortedBrands = useMemo(
    () => [...brands].sort((a, b) => a.name.localeCompare(b.name, 'es-AR')),
    [brands]
  );

  return (
    <div className="py-8 md:py-12">
      <Container>
        <Breadcrumbs items={[{ label: 'Inicio', to: paths.home }, { label: 'Marcas' }]} />

        <div className="pb-6 border-b border-line flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-label-mono text-accent-ink">Directorio A–Z</p>
            <h1 className="text-h1 text-ink mt-1">Marcas de referencia</h1>
            <p className="text-sm text-muted mt-2 max-w-2xl">
              Las marcas exhibidas se utilizan únicamente como referencia visual para esta demostración y no implican representación comercial oficial.
            </p>
          </div>
          <p className="font-mono text-xs text-muted tabular-nums">
            {sortedBrands.length} marcas
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {sortedBrands.map((brand) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              productCount={counts.get(brand.id) ?? 0}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}
