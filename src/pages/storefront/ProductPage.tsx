import { LuCheck, LuPlus } from 'react-icons/lu';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { WhatsAppIcon } from '../../components/icons/WhatsAppIcon';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Container } from '../../components/layout/Container';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { AvailabilityBadge } from '../../components/ui/StatusPill';
import { useStoreContext } from '../../context/StoreContext';
import { getPublicAvailability, resolvePrice } from '../../domain/pricing';
import { buildSingleProductWhatsAppMessage } from '../../domain/quote';
import { ProductCard } from '../../features/catalog/ProductCard';
import { ProductGallery } from '../../features/catalog/ProductGallery';
import { ProductSpecs } from '../../features/catalog/ProductSpecs';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { usePrice } from '../../hooks/usePrice';
import { useQuote } from '../../hooks/useQuote';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatARS, formatDateShort } from '../../utils/format';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isDemo, paths } = useStoreContext();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const promotions = useCatalogStore((s) => s.promotions);
  const settings = useSettingsStore((s) => s.settings);

  const product = products.find((p) => p.slug === slug && p.published);
  const category = product ? categories.find((c) => c.id === product.categoryId) : undefined;
  const brand = product?.brandId ? brands.find((b) => b.id === product.brandId) : undefined;

  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const { addProductToQuote } = useQuote();

  const price = usePrice(product ?? { id: '', regularPrice: undefined });

  useDocumentTitle({
    title: product
      ? `${product.name} — Ferretería PUNTO FIRME (demo)`
      : 'Producto no encontrado — PUNTO FIRME (demo)',
    description: product?.description,
    noindex: true,
  });

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.published &&
          p.id !== product.id &&
          (p.categoryId === product.categoryId || (product.brandId && p.brandId === product.brandId))
      )
      .slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="py-16">
        <Container>
          <EmptyState
            title="Producto no encontrado"
            description="El producto solicitado no está publicado o cambió de identificador en la demo."
            actionLabel="Volver al catálogo"
            onAction={() => {
              window.location.href = paths.products;
            }}
          />
        </Container>
      </div>
    );
  }

  const publicAvail = getPublicAvailability(product);
  const isOut = publicAvail === 'out_of_stock';
  const mainPrice = price.sale ?? price.regular;

  const whatsappDirectUrl = buildWhatsAppUrl(
    settings?.whatsapp,
    buildSingleProductWhatsAppMessage({
      storeName: settings?.displayName ?? 'Ferretería PUNTO FIRME',
      isDemo,
      productName: product.name,
      sku: product.sku,
      model: product.model,
      quantity: qty,
    })
  );

  const handleAdd = () => {
    addProductToQuote(product, qty, mainPrice);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="py-8 md:py-12">
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Inicio', to: paths.home },
            { label: 'Productos', to: paths.products },
            ...(category ? [{ label: category.name, to: paths.category(category.slug) }] : []),
            { label: product.name },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Galería izquierda */}
          <div className="lg:col-span-6">
            <ProductGallery images={product.images} productName={product.name} />
          </div>

          {/* Ficha de compra/presupuesto sticky derecha */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-2 border-b border-line pb-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted">
                {brand && (settings?.showBrands ?? true) && (
                  <Link
                    to={paths.brand(brand.slug)}
                    className="uppercase text-accent-ink hover:underline underline-offset-4 font-medium"
                  >
                    {brand.name}
                  </Link>
                )}
                {brand && product.model && <span aria-hidden="true">·</span>}
                {product.model && <span>Mod. {product.model}</span>}
                {product.sku && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>SKU {product.sku}</span>
                  </>
                )}
              </div>

              <h1 className="text-h1 text-ink">{product.name}</h1>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <AvailabilityBadge status={publicAvail} />
                {price.discountPercent && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-accent text-ink font-mono text-xs font-bold">
                    {price.discountPercent}% OFF
                    {price.validUntil ? ` · Hasta ${formatDateShort(price.validUntil)}` : ''}
                  </span>
                )}
              </div>
            </div>

            {/* Bloque de precio */}
            <div className="space-y-1.5">
              {mainPrice ? (
                <>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-3xl sm:text-4xl font-bold text-ink tabular-nums">
                      {formatARS(mainPrice)}
                    </span>
                    {price.sale && price.regular && (
                      <span className="font-mono text-base text-muted line-through tabular-nums">
                        {formatARS(price.regular)}
                      </span>
                    )}
                  </div>
                  {price.transfer && (
                    <p className="font-mono text-sm text-ink tabular-nums">
                      <span className="font-medium">{formatARS(price.transfer)}</span>{' '}
                      <span className="text-muted">por transferencia bancaria</span>
                    </p>
                  )}
                  {price.installment && (
                    <p className="text-sm text-muted tabular-nums">
                      Hasta {price.installment.count} cuotas{' '}
                      {price.installment.interestFree ? 'sin interés ' : ''}de{' '}
                      <span className="font-mono text-ink font-medium">
                        {formatARS(price.installment.amount)}
                      </span>
                    </p>
                  )}
                  <p className="text-xs text-muted pt-1">
                    Importe de referencia demostrativo · Confirmar vigencia y stock con el comercio.
                  </p>
                </>
              ) : (
                <div className="rounded-lg border border-line bg-paper p-4">
                  <p className="font-display text-lg font-bold text-accent-ink">
                    Consultar precio
                  </p>
                  <p className="text-xs text-muted mt-1">
                    Este artículo requiere confirmación directa por variación de medidas o cotización diaria.
                  </p>
                </div>
              )}
            </div>

            {/* Selector de cantidad y CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <QuantityStepper
                  value={qty}
                  onChange={setQty}
                  label="Cantidad a presupuestar"
                />
                <Button
                  variant={addedFeedback ? 'secondary' : 'primary-ink'}
                  size="lg"
                  disabled={isOut}
                  onClick={handleAdd}
                  leftIcon={
                    addedFeedback ? (
                      <LuCheck size={17} strokeWidth={1.75} />
                    ) : (
                      <LuPlus size={17} strokeWidth={1.5} />
                    )
                  }
                  className="flex-1 min-w-[200px]"
                >
                  {addedFeedback ? 'Agregado al presupuesto' : 'Agregar al presupuesto'}
                </Button>
              </div>

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-whatsapp text-surface text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Consultar este producto por WhatsApp</span>
              </a>
            </div>

            <div className="pt-4 border-t border-line">
              <h2 className="text-label-mono text-muted mb-2">Descripción</h2>
              <p className="text-sm text-ink leading-relaxed">{product.description}</p>
            </div>
          </div>
        </div>

        {/* Especificaciones */}
        <div className="mt-14 max-w-4xl">
          <ProductSpecs specifications={product.specifications} />
        </div>

        {/* Relacionados */}
        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-16 pt-12 border-t border-line">
            <h2 id="related-heading" className="text-h2 text-ink mb-6">
              Productos relacionados
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  price={resolvePrice(p, promotions, settings?.payment ?? {})}
                  brandName={p.brandId ? brands.find((b) => b.id === p.brandId)?.name : undefined}
                  compact
                />
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
