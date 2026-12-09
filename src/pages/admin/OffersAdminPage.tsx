import { LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Drawer } from '../../components/ui/Drawer';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field } from '../../components/ui/Field';
import { Input, Textarea } from '../../components/ui/Input';
import { PromotionStatusBadge } from '../../components/ui/StatusPill';
import { Switch } from '../../components/ui/Switch';
import { useStoreContext } from '../../context/StoreContext';
import { getPromotionStatus, resolvePrice } from '../../domain/pricing';
import { promotionSchema } from '../../domain/schemas';
import { normalizeText, slugify } from '../../domain/slug';
import type { Promotion } from '../../domain/types';
import { OfferCard } from '../../features/offers/OfferCard';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { useToastStore } from '../../stores/toastStore';
import { formatDateShort } from '../../utils/format';

function toDateInputValue(iso?: string): string {
  if (!iso) return new Date().toISOString().slice(0, 10);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export default function OffersAdminPage() {
  const { storeId } = useStoreContext();
  const promotions = useCatalogStore((s) => s.promotions);
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const savePromotion = useCatalogStore((s) => s.savePromotion);
  const deletePromotion = useCatalogStore((s) => s.deletePromotion);
  const settings = useSettingsStore((s) => s.settings);
  const pushToast = useToastStore((s) => s.push);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Promotion | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discountStr, setDiscountStr] = useState('15');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [active, setActive] = useState(true);
  const [highlighted, setHighlighted] = useState(true);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [prodQuery, setProdQuery] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 14);
    setEditing(null);
    setTitle('');
    setDescription('');
    setDiscountStr('15');
    setStartDate(today.toISOString().slice(0, 10));
    setEndDate(nextWeek.toISOString().slice(0, 10));
    setActive(true);
    setHighlighted(true);
    const pricedFirst = products.find((p) => typeof p.regularPrice === 'number');
    setSelectedProductIds(pricedFirst ? [pricedFirst.id] : []);
    setProdQuery('');
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (promo: Promotion) => {
    setEditing(promo);
    setTitle(promo.title);
    setDescription(promo.description ?? '');
    setDiscountStr(String(promo.discountPercent));
    setStartDate(toDateInputValue(promo.startAt));
    setEndDate(toDateInputValue(promo.endAt));
    setActive(promo.active);
    setHighlighted(promo.highlighted);
    setSelectedProductIds(promo.productIds);
    setProdQuery('');
    setErrors({});
    setDrawerOpen(true);
  };

  const handleToggleActive = async (promo: Promotion, next: boolean) => {
    await savePromotion({ ...promo, active: next });
    pushToast({
      title: `Oferta ${next ? 'activada' : 'pausada'}`,
      description: promo.title,
      variant: 'success',
    });
  };

  const filteredProducts = useMemo(() => {
    const q = normalizeText(prodQuery);
    return products.filter((p) => {
      if (!q) return true;
      return normalizeText(`${p.name} ${p.sku ?? ''} ${p.model ?? ''}`).includes(q);
    });
  }, [products, prodQuery]);

  const previewPromo: Promotion = useMemo(
    () => ({
      id: editing?.id ?? 'preview-promo',
      storeId,
      title: title.trim() || 'Oferta de demostración',
      slug: slugify(title || 'oferta-demo'),
      description: description.trim() || undefined,
      productIds: selectedProductIds,
      discountPercent: Math.min(90, Math.max(1, Number(discountStr) || 15)),
      startAt: `${startDate || '2026-01-01'}T00:00:00.000Z`,
      endAt: `${endDate || '2026-12-31'}T23:59:59.000Z`,
      active: true,
      highlighted,
    }),
    [description, discountStr, editing?.id, endDate, highlighted, selectedProductIds, startDate, storeId, title]
  );

  const previewProduct = useMemo(() => {
    const id = selectedProductIds[0];
    return products.find((p) => p.id === id) ?? products.find((p) => typeof p.regularPrice === 'number');
  }, [products, selectedProductIds]);

  const previewPrice = useMemo(() => {
    if (!previewProduct) return {};
    return resolvePrice(
      previewProduct,
      [previewPromo],
      settings?.payment ?? {},
      new Date(previewPromo.startAt)
    );
  }, [previewProduct, previewPromo, settings?.payment]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    const draft: Promotion = {
      id: editing?.id ?? `promo-${Date.now().toString(36)}`,
      storeId,
      title: title.trim(),
      slug: slugify(title || `oferta-${Date.now()}`),
      description: description.trim() || undefined,
      productIds: selectedProductIds,
      discountPercent: Number(discountStr),
      startAt: new Date(`${startDate}T00:00:00`).toISOString(),
      endAt: new Date(`${endDate}T23:59:59`).toISOString(),
      active,
      highlighted,
    };

    const parsed = promotionSchema.safeParse(draft);
    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const k = String(issue.path[0] ?? 'form');
        if (!nextErrs[k]) nextErrs[k] = issue.message;
      });
      setErrors(nextErrs);
      return;
    }

    setSaving(true);
    try {
      await savePromotion(parsed.data);
      pushToast({
        title: editing ? 'Oferta actualizada' : 'Oferta creada',
        description: `${parsed.data.title} (${parsed.data.discountPercent}% OFF)`,
        variant: 'success',
      });
      setDrawerOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    await deletePromotion(storeId, target.id);
    pushToast({ title: `Oferta eliminada: ${target.title}`, variant: 'warning' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-mono text-accent-ink mb-1">Promociones</p>
          <h1 className="text-display-l text-ink">Ofertas y campañas</h1>
          <p className="text-sm text-muted mt-1">
            El descuento se calcula automáticamente sobre el precio regular de los productos incluidos.
          </p>
        </div>
        <Button
          variant="primary-ink"
          size="md"
          leftIcon={<LuPlus size={16} strokeWidth={1.5} />}
          onClick={openNew}
        >
          Nueva oferta
        </Button>
      </div>

      {promotions.length === 0 ? (
        <EmptyState
          title="No hay ofertas cargadas"
          description="Creá una promoción para destacar descuentos por fecha en el inicio y en la página de ofertas."
          actionLabel="Crear primera oferta"
          onAction={openNew}
        />
      ) : (
        <div className="border border-line rounded-lg bg-surface divide-y divide-line">
          {promotions.map((promo) => {
            const status = getPromotionStatus(promo);
            return (
              <div
                key={promo.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-paper/45"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2 py-0.5 rounded bg-accent text-ink font-mono text-xs font-bold">
                      {promo.discountPercent}% OFF
                    </span>
                    <h2 className="font-display text-base font-bold text-ink truncate">
                      {promo.title}
                    </h2>
                    <PromotionStatusBadge status={status} />
                  </div>
                  <p className="text-xs text-muted">
                    Vigencia:{' '}
                    <span className="font-mono text-ink">
                      {formatDateShort(promo.startAt)} → {formatDateShort(promo.endAt)}
                    </span>{' '}
                    · {promo.productIds.length}{' '}
                    {promo.productIds.length === 1 ? 'producto' : 'productos'}
                    {promo.highlighted ? ' · Destacada en inicio' : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={promo.active}
                      onChange={(v) => handleToggleActive(promo, v)}
                      label={`Activar oferta ${promo.title}`}
                    />
                    <span className="text-xs text-muted w-14">
                      {promo.active ? 'Activa' : 'Pausada'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openEdit(promo)}
                    aria-label={`Editar ${promo.title}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line hover:border-ink text-ink cursor-pointer"
                  >
                    <LuPencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(promo)}
                    aria-label={`Eliminar ${promo.title}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line hover:border-danger text-muted hover:text-danger cursor-pointer"
                  >
                    <LuTrash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Editar oferta' : 'Nueva oferta'}
        sizeClass="w-full max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6 items-start">
            <div className="space-y-4">
              <Field label="Título de la campaña" htmlFor="promo-title" required error={errors.title}>
                <Input
                  id="promo-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Semana de Herramientas Eléctricas"
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Field label="Descuento (%)" htmlFor="promo-pct" required error={errors.discountPercent}>
                  <Input
                    id="promo-pct"
                    type="number"
                    min="1"
                    max="90"
                    value={discountStr}
                    onChange={(e) => setDiscountStr(e.target.value)}
                    className="font-mono"
                  />
                </Field>
                <Field label="Desde" htmlFor="promo-start" required error={errors.startAt}>
                  <Input
                    id="promo-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="font-mono text-xs"
                  />
                </Field>
                <Field label="Hasta" htmlFor="promo-end" required error={errors.endAt}>
                  <Input
                    id="promo-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="font-mono text-xs"
                  />
                </Field>
              </div>

              <Field label="Descripción corta (opcional)" htmlFor="promo-desc">
                <Textarea
                  id="promo-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Aclaraciones de vigencia o líneas incluidas..."
                />
              </Field>

              <div className="flex flex-wrap gap-6 rounded-lg border border-line bg-paper/60 p-3.5">
                <Checkbox
                  id="promo-active"
                  label="Campaña activa"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                <Checkbox
                  id="promo-highlighted"
                  label="Destacar en página de inicio"
                  checked={highlighted}
                  onChange={(e) => setHighlighted(e.target.checked)}
                />
              </div>
            </div>

            {/* Vista previa de OfferCard */}
            <div className="rounded-lg border border-line bg-paper p-3">
              <p className="text-label-mono text-accent-ink mb-2">Vista previa</p>
              {previewProduct ? (
                <OfferCard
                  product={previewProduct}
                  price={previewPrice}
                  brandName={brands.find((b) => b.id === previewProduct.brandId)?.name}
                />
              ) : (
                <p className="text-xs text-muted py-8 text-center">
                  Seleccioná un producto con precio regular para ver la tarjeta.
                </p>
              )}
            </div>
          </div>

          {/* Selector de productos */}
          <div className="space-y-3 rounded-lg border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-ink">
                  Productos incluidos ({selectedProductIds.length})
                </p>
                {errors.productIds && (
                  <p className="text-xs text-danger font-medium mt-0.5">{errors.productIds}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {categories.slice(0, 4).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      const catIds = products
                        .filter((p) => p.categoryId === cat.id && typeof p.regularPrice === 'number')
                        .map((p) => p.id);
                      setSelectedProductIds((prev) => Array.from(new Set([...prev, ...catIds])));
                    }}
                    className="px-2 py-1 rounded border border-line bg-paper text-[11px] text-ink hover:border-ink cursor-pointer"
                  >
                    + {cat.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <Input
              value={prodQuery}
              onChange={(e) => setProdQuery(e.target.value)}
              placeholder="Buscar producto para incluir en la oferta..."
            />

            <div className="divide-y divide-line border border-line rounded-lg max-h-64 overflow-y-auto">
              {filteredProducts.map((p) => {
                const checked = selectedProductIds.includes(p.id);
                return (
                  <div key={p.id} className="px-3 py-2 flex items-center justify-between gap-3">
                    <Checkbox
                      id={`promo-prod-${p.id}`}
                      label={p.name}
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedProductIds((prev) => [...prev, p.id]);
                        } else {
                          setSelectedProductIds((prev) => prev.filter((id) => id !== p.id));
                        }
                      }}
                    />
                    <span className="font-mono text-[11px] text-muted shrink-0">
                      {typeof p.regularPrice === 'number'
                        ? `$${p.regularPrice.toLocaleString('es-AR')}`
                        : 'Consultar'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="sticky bottom-0 bg-surface pt-4 pb-2 border-t border-line flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary-ink" loading={saving}>
              {editing ? 'Guardar oferta' : 'Crear oferta'}
            </Button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title="¿Eliminar oferta?"
        message={`Se eliminará «${confirmDelete?.title}» y los productos volverán inmediatamente a su precio regular.`}
        confirmLabel="Eliminar oferta"
      />
    </div>
  );
}
