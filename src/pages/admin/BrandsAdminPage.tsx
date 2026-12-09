import { LuLink2, LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useMemo, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Drawer } from '../../components/ui/Drawer';
import { Field } from '../../components/ui/Field';
import { Input, Textarea } from '../../components/ui/Input';
import { useStoreContext } from '../../context/StoreContext';
import { brandSchema } from '../../domain/schemas';
import { normalizeText, slugify } from '../../domain/slug';
import type { Brand } from '../../domain/types';
import { useCatalogStore } from '../../stores/catalogStore';
import { useToastStore } from '../../stores/toastStore';

export default function BrandsAdminPage() {
  const { storeId } = useStoreContext();
  const brands = useCatalogStore((s) => s.brands);
  const products = useCatalogStore((s) => s.products);
  const saveBrand = useCatalogStore((s) => s.saveBrand);
  const deleteBrand = useCatalogStore((s) => s.deleteBrand);
  const saveProduct = useCatalogStore((s) => s.saveProduct);
  const pushToast = useToastStore((s) => s.push);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Brand | null>(null);
  const [assigningBrand, setAssigningBrand] = useState<Brand | null>(null);
  const [productSearch, setProductSearch] = useState('');

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [description, setDescription] = useState('');
  const [isReference, setIsReference] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const countByBrand = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      if (p.brandId) map.set(p.brandId, (map.get(p.brandId) ?? 0) + 1);
    });
    return map;
  }, [products]);

  const openNew = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setSpecialty('');
    setDescription('');
    setIsReference(true);
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setName(brand.name);
    setSlug(brand.slug);
    setSpecialty(brand.specialty ?? '');
    setDescription(brand.description ?? '');
    setIsReference(brand.isReference);
    setErrors({});
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    const draft: Brand = {
      id: editing?.id ?? `brand-${Date.now().toString(36)}`,
      storeId,
      name: name.trim(),
      slug: slugify(slug || name),
      specialty: specialty.trim() || undefined,
      description: description.trim() || undefined,
      isReference,
    };

    const parsed = brandSchema.safeParse(draft);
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
      await saveBrand(parsed.data);
      pushToast({
        title: editing ? 'Marca actualizada' : 'Marca creada',
        description: parsed.data.name,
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
    try {
      await deleteBrand(storeId, target.id);
      pushToast({ title: `Marca eliminada: ${target.name}`, variant: 'warning' });
    } catch (err) {
      pushToast({
        title: 'No se pudo eliminar',
        description: err instanceof Error ? err.message : 'Tiene productos asociados.',
        variant: 'danger',
      });
    }
  };

  const toggleProductBrand = async (productId: string, attach: boolean) => {
    if (!assigningBrand) return;
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    await saveProduct(
      {
        ...prod,
        brandId: attach ? assigningBrand.id : undefined,
      },
      `${attach ? 'Asociado' : 'Desvinculado'} ${prod.name} con ${assigningBrand.name}`
    );
  };

  const filteredProductsForAssign = useMemo(() => {
    const q = normalizeText(productSearch);
    return products.filter((p) => {
      if (!q) return true;
      return normalizeText(`${p.name} ${p.sku ?? ''} ${p.model ?? ''}`).includes(q);
    });
  }, [products, productSearch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-mono text-accent-ink mb-1">Catálogo</p>
          <h1 className="text-display-l text-ink">Marcas de referencia</h1>
          <p className="text-sm text-muted mt-1">
            Administrá las marcas trabajadas en la ferretería y asociá sus productos.
          </p>
        </div>
        <Button
          variant="primary-ink"
          size="md"
          leftIcon={<LuPlus size={16} strokeWidth={1.5} />}
          onClick={openNew}
        >
          Nueva marca
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {brands.map((brand) => {
          const count = countByBrand.get(brand.id) ?? 0;
          return (
            <div
              key={brand.id}
              className="rounded-lg border border-line bg-surface p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">{brand.name}</h2>
                    {brand.specialty && (
                      <p className="text-xs font-mono text-accent-ink mt-0.5">{brand.specialty}</p>
                    )}
                  </div>
                  <span className="font-mono text-xs text-muted tabular-nums">
                    {count} {count === 1 ? 'ítem' : 'ítems'}
                  </span>
                </div>
                {brand.description && (
                  <p className="text-xs text-muted mt-2.5 leading-relaxed line-clamp-2">
                    {brand.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<LuLink2 size={14} />}
                  onClick={() => {
                    setProductSearch('');
                    setAssigningBrand(brand);
                  }}
                >
                  Asociar productos
                </Button>

                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(brand)}
                    aria-label={`Editar ${brand.name}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line hover:border-ink text-ink cursor-pointer"
                  >
                    <LuPencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(brand)}
                    aria-label={`Eliminar ${brand.name}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line hover:border-danger text-muted hover:text-danger cursor-pointer"
                  >
                    <LuTrash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Drawer alta/edición */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Editar marca' : 'Nueva marca'}
        sizeClass="w-full max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Nombre de la marca" htmlFor="brand-name" required error={errors.name}>
            <Input
              id="brand-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editing) setSlug(slugify(e.target.value));
              }}
            />
          </Field>

          <Field label="Slug" htmlFor="brand-slug" required error={errors.slug}>
            <Input
              id="brand-slug"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="font-mono text-xs"
            />
          </Field>

          <Field label="Especialidad / Rubro" htmlFor="brand-spec">
            <Input
              id="brand-spec"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="Ej: Herramientas eléctricas de uso profesional"
            />
          </Field>

          <Field label="Descripción breve" htmlFor="brand-desc">
            <Textarea
              id="brand-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>

          <Checkbox
            id="brand-ref"
            label="Mostrar en el carril de marcas de referencia"
            checked={isReference}
            onChange={(e) => setIsReference(e.target.checked)}
          />

          <div className="pt-4 border-t border-line flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary-ink" loading={saving}>
              Guardar marca
            </Button>
          </div>
        </form>
      </Drawer>

      {/* Drawer asociación de productos */}
      <Drawer
        open={Boolean(assigningBrand)}
        onClose={() => setAssigningBrand(null)}
        title={`Productos de ${assigningBrand?.name ?? ''}`}
        subtitle="Marcá los productos que pertenecen a esta marca."
        sizeClass="w-full max-w-xl"
      >
        <div className="space-y-4">
          <Input
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            placeholder="Filtrar productos por nombre o SKU..."
          />
          <div className="divide-y divide-line border border-line rounded-lg max-h-[65dvh] overflow-y-auto">
            {filteredProductsForAssign.map((p) => {
              const checked = p.brandId === assigningBrand?.id;
              return (
                <div key={p.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <Checkbox
                    id={`assign-${p.id}`}
                    label={p.name}
                    checked={checked}
                    onChange={(e) => void toggleProductBrand(p.id, e.target.checked)}
                  />
                  <span className="font-mono text-[11px] text-muted shrink-0">
                    {p.sku ?? p.model ?? ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </Drawer>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title="¿Eliminar marca?"
        message={`Se eliminará «${confirmDelete?.name}». Si tiene productos asociados deberás desvincularlos antes.`}
        confirmLabel="Eliminar"
      />
    </div>
  );
}
