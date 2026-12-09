import { LuArrowUp, LuPlus, LuTrash2, LuUpload } from 'react-icons/lu';
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { Drawer } from '../../components/ui/Drawer';
import { Field } from '../../components/ui/Field';
import { Input, Textarea } from '../../components/ui/Input';
import { ProductImage } from '../../components/ui/ProductImage';
import { Select } from '../../components/ui/Select';
import { useStoreContext } from '../../context/StoreContext';
import { resolvePrice } from '../../domain/pricing';
import { productSchema } from '../../domain/schemas';
import { slugify } from '../../domain/slug';
import type { Availability, Product, ProductImage as ProductImageType } from '../../domain/types';
import { useStorePaths } from '../../hooks/useStorePaths';
import { compressImageToWebP } from '../../services/storage';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { useToastStore } from '../../stores/toastStore';
import { DEMO_IMAGE_LIBRARY } from '../../utils/productVisuals';
import { ProductCard } from '../catalog/ProductCard';

interface ProductFormDrawerProps {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}

interface SpecRow {
  key: string;
  value: string;
}

const SVG_PRESETS = [
  { token: 'svg://drill', label: 'Ilustr. Taladro' },
  { token: 'svg://grinder', label: 'Ilustr. Amoladora' },
  { token: 'svg://hammer', label: 'Ilustr. Martillo' },
  { token: 'svg://wrench', label: 'Ilustr. Llave' },
  { token: 'svg://cable', label: 'Ilustr. Cable' },
  { token: 'svg://paint', label: 'Ilustr. Pintura' },
  { token: 'svg://pipe', label: 'Ilustr. Caño/Codo' },
  { token: 'svg://helmet', label: 'Ilustr. Seguridad' },
];

export function ProductFormDrawer({ open, onClose, product }: ProductFormDrawerProps) {
  const { storeId } = useStoreContext();
  const paths = useStorePaths();
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const products = useCatalogStore((s) => s.products);
  const promotions = useCatalogStore((s) => s.promotions);
  const saveProduct = useCatalogStore((s) => s.saveProduct);
  const settings = useSettingsStore((s) => s.settings);
  const pushToast = useToastStore((s) => s.push);

  const isEditing = Boolean(product);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [model, setModel] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [availability, setAvailability] = useState<Availability>('available');
  const [regularPriceStr, setRegularPriceStr] = useState('');
  const [stockStr, setStockStr] = useState('');
  const [lowStockStr, setLowStockStr] = useState('5');
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [images, setImages] = useState<ProductImageType[]>([]);
  const [specRows, setSpecRows] = useState<SpecRow[]>([]);
  const [customUrl, setCustomUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (product) {
      setName(product.name);
      setSlug(product.slug);
      setSlugTouched(true);
      setCategoryId(product.categoryId);
      setBrandId(product.brandId ?? '');
      setModel(product.model ?? '');
      setSku(product.sku ?? '');
      setDescription(product.description);
      setAvailability(product.availability);
      setRegularPriceStr(
        typeof product.regularPrice === 'number' ? String(product.regularPrice) : ''
      );
      setStockStr(typeof product.stock === 'number' ? String(product.stock) : '');
      setLowStockStr(
        typeof product.lowStockThreshold === 'number' ? String(product.lowStockThreshold) : '5'
      );
      setFeatured(product.featured);
      setPublished(product.published);
      setImages(product.images);
      setSpecRows(
        Object.entries(product.specifications).map(([key, value]) => ({ key, value }))
      );
    } else {
      setName('');
      setSlug('');
      setSlugTouched(false);
      setCategoryId(categories[0]?.id ?? '');
      setBrandId('');
      setModel('');
      setSku('');
      setDescription('');
      setAvailability('available');
      setRegularPriceStr('');
      setStockStr('12');
      setLowStockStr('5');
      setFeatured(false);
      setPublished(true);
      setImages([
        {
          src: DEMO_IMAGE_LIBRARY[0].src,
          alt: 'Imagen de producto de demostración',
          width: 800,
          height: 800,
        },
      ]);
      setSpecRows([{ key: 'Uso', value: 'Profesional / Taller' }]);
    }
    setCustomUrl('');
    setErrors({});
  }, [open, product, categories]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleUploadFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const webpDataUrl = await compressImageToWebP(file, 800);
      setImages((prev) => [
        ...prev,
        {
          src: webpDataUrl,
          alt: name.trim() || file.name,
          width: 800,
          height: 800,
        },
      ]);
      pushToast({
        title: 'Imagen agregada y optimizada',
        description: 'Se comprimió a WebP para cuidar el almacenamiento local.',
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'No se pudo cargar la imagen',
        description: err instanceof Error ? err.message : 'Formato inválido.',
        variant: 'danger',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addLibraryImage = (src: string, label: string) => {
    setImages((prev) => [
      ...prev,
      {
        src,
        alt: name.trim() || label,
        width: 800,
        height: 800,
      },
    ]);
  };

  const addCustomUrl = () => {
    const clean = customUrl.trim();
    if (!clean) return;
    setImages((prev) => [
      ...prev,
      {
        src: clean,
        alt: name.trim() || 'Imagen de producto',
        width: 800,
        height: 800,
      },
    ]);
    setCustomUrl('');
  };

  const makePrimaryImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy];
    });
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const parsedRegularPrice = useMemo(() => {
    const num = Number(regularPriceStr.replace(',', '.'));
    return regularPriceStr.trim() !== '' && Number.isFinite(num) && num > 0 ? Math.round(num) : undefined;
  }, [regularPriceStr]);

  const draftProduct: Product = useMemo(() => {
    const now = new Date().toISOString();
    const specs: Record<string, string> = {};
    specRows.forEach((r) => {
      if (r.key.trim() && r.value.trim()) {
        specs[r.key.trim()] = r.value.trim();
      }
    });

    const parsedStock =
      stockStr.trim() !== '' && Number.isFinite(Number(stockStr))
        ? Math.max(0, Math.round(Number(stockStr)))
        : undefined;
    const parsedThreshold =
      lowStockStr.trim() !== '' && Number.isFinite(Number(lowStockStr))
        ? Math.max(0, Math.round(Number(lowStockStr)))
        : undefined;

    return {
      id: product?.id ?? `prod-${Date.now().toString(36)}`,
      storeId,
      categoryId,
      brandId: brandId || undefined,
      name: name.trim(),
      slug: slugify(slug || name),
      model: model.trim() || undefined,
      sku: sku.trim() || undefined,
      description: description.trim(),
      images: images.map((img) => ({
        ...img,
        alt: img.alt || name.trim() || 'Producto',
      })),
      specifications: specs,
      availability,
      stock: parsedStock,
      lowStockThreshold: parsedThreshold,
      regularPrice: parsedRegularPrice,
      featured,
      published,
      createdAt: product?.createdAt ?? now,
      updatedAt: now,
    };
  }, [
    availability,
    brandId,
    categoryId,
    description,
    featured,
    images,
    lowStockStr,
    model,
    name,
    parsedRegularPrice,
    product,
    published,
    sku,
    slug,
    specRows,
    stockStr,
    storeId,
  ]);

  const previewPrice = useMemo(
    () => resolvePrice(draftProduct, promotions, settings?.payment ?? {}),
    [draftProduct, promotions, settings?.payment]
  );

  const previewBrandName = brands.find((b) => b.id === brandId)?.name;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!draftProduct.slug) {
      setErrors({ slug: 'Ingresá un slug válido.' });
      return;
    }

    const slugConflict = products.some(
      (p) => p.slug === draftProduct.slug && p.id !== draftProduct.id
    );
    if (slugConflict) {
      setErrors({ slug: 'Ya existe otro producto con esta URL amigable.' });
      return;
    }

    const parsed = productSchema.safeParse(draftProduct);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const saved = await saveProduct(parsed.data);
      pushToast({
        title: isEditing ? 'Producto actualizado' : 'Producto creado en el catálogo',
        description: saved.name,
        variant: 'success',
        action: saved.published
          ? { label: 'Ver en la tienda', to: paths.product(saved.slug) }
          : undefined,
      });
      onClose();
    } catch (err) {
      pushToast({
        title: 'No se pudo guardar el producto',
        description: err instanceof Error ? err.message : 'Revisá los campos.',
        variant: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar producto' : 'Nuevo producto'}
      subtitle="Los cambios se reflejan de inmediato en la tienda demostrativa."
      sizeClass="w-full max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Vista previa en vivo */}
        <div className="rounded-lg border border-line bg-paper p-4">
          <p className="text-label-mono text-accent-ink mb-3">Vista previa en tienda</p>
          <div className="max-w-[240px] bg-surface p-3 rounded-lg border border-line">
            <ProductCard
              product={{
                ...draftProduct,
                name: draftProduct.name || 'Nombre del producto',
              }}
              price={previewPrice}
              brandName={previewBrandName}
              compact
            />
          </div>
        </div>

        {/* Datos principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nombre del producto" htmlFor="prod-name" required error={errors.name} className="sm:col-span-2">
            <Input
              id="prod-name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Ej: Taladro Percutor Inalámbrico 20V"
            />
          </Field>

          <Field
            label="URL amigable (slug)"
            htmlFor="prod-slug"
            required
            error={errors.slug}
            hint="Se genera automáticamente, podés ajustarla."
          >
            <Input
              id="prod-slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              className="font-mono text-xs"
            />
          </Field>

          <Field label="Categoría" htmlFor="prod-cat" required error={errors.categoryId}>
            <Select
              id="prod-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Seleccionar categoría</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Marca de referencia" htmlFor="prod-brand">
            <Select
              id="prod-brand"
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
            >
              <option value="">Sin marca asignada</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Modelo" htmlFor="prod-model">
            <Input
              id="prod-model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Ej: PF-TP20"
            />
          </Field>

          <Field label="Código interno / SKU" htmlFor="prod-sku">
            <Input
              id="prod-sku"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="Ej: HER-1042"
              className="font-mono"
            />
          </Field>

          <Field label="Disponibilidad pública" htmlFor="prod-avail">
            <Select
              id="prod-avail"
              value={availability}
              onChange={(e) => setAvailability(e.target.value as Availability)}
            >
              <option value="available">Disponible</option>
              <option value="consult">Consultar disponibilidad</option>
              <option value="out_of_stock">Sin stock</option>
            </Select>
          </Field>

          <Field
            label="Precio regular (ARS)"
            htmlFor="prod-price"
            error={errors.regularPrice}
            hint="Dejalo vacío para mostrar «Consultar precio»."
          >
            <Input
              id="prod-price"
              type="number"
              min="0"
              step="1"
              value={regularPriceStr}
              onChange={(e) => setRegularPriceStr(e.target.value)}
              placeholder="Ej: 185000"
              className="font-mono"
            />
          </Field>

          <Field label="Stock estimado" htmlFor="prod-stock">
            <Input
              id="prod-stock"
              type="number"
              min="0"
              value={stockStr}
              onChange={(e) => setStockStr(e.target.value)}
              placeholder="Ej: 12"
              className="font-mono"
            />
          </Field>

          <Field label="Alerta stock bajo" htmlFor="prod-lowstock">
            <Input
              id="prod-lowstock"
              type="number"
              min="0"
              value={lowStockStr}
              onChange={(e) => setLowStockStr(e.target.value)}
              className="font-mono"
            />
          </Field>
        </div>

        <div className="flex flex-wrap gap-6 rounded-lg border border-line bg-paper/60 p-4">
          <Checkbox
            id="prod-published"
            label="Publicado en la tienda"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          <Checkbox
            id="prod-featured"
            label="Destacado en el inicio"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
        </div>

        <Field label="Descripción comercial" htmlFor="prod-desc" required error={errors.description}>
          <Textarea
            id="prod-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describí uso recomendado, ventajas y compatibilidades..."
          />
        </Field>

        {/* Imágenes */}
        <div className="space-y-3 rounded-lg border border-line p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-ink">Imágenes del producto</p>
              <p className="text-xs text-muted">
                Elegí de la biblioteca de estudio, usá un ícono técnico o subí un archivo (WebP automático).
              </p>
            </div>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-line bg-surface hover:border-ink text-xs font-medium text-ink cursor-pointer">
              <LuUpload size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>{uploading ? 'Procesando...' : 'Subir archivo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadFile}
                disabled={uploading}
                className="sr-only"
              />
            </label>
          </div>

          {errors.images && <p className="text-xs text-danger font-medium">{errors.images}</p>}

          {/* Lista de imágenes cargadas */}
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <div key={`${img.src}-${idx}`} className="border border-line rounded-lg p-2 bg-paper space-y-2">
                  <div className="rounded overflow-hidden bg-paper-deep">
                    <ProductImage src={img.src} alt={img.alt} />
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    {idx === 0 ? (
                      <span className="font-mono text-accent-ink font-medium">Principal</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makePrimaryImage(idx)}
                        className="inline-flex items-center gap-0.5 text-muted hover:text-ink cursor-pointer"
                      >
                        <LuArrowUp size={12} />
                        <span>Principal</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Quitar imagen"
                      className="text-muted hover:text-danger p-1 cursor-pointer"
                    >
                      <LuTrash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Selector rápido de biblioteca */}
          <div className="pt-2 border-t border-line space-y-2">
            <p className="text-xs font-medium text-muted">Agregar desde biblioteca de estudio:</p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_IMAGE_LIBRARY.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => addLibraryImage(opt.src, opt.label)}
                  className="px-2.5 py-1.5 rounded border border-line bg-surface hover:border-ink text-xs text-ink cursor-pointer"
                >
                  + {opt.label.replace(' (Estudio)', '')}
                </button>
              ))}
              {SVG_PRESETS.map((preset) => (
                <button
                  key={preset.token}
                  type="button"
                  onClick={() => addLibraryImage(preset.token, preset.label)}
                  className="px-2.5 py-1.5 rounded border border-line bg-paper hover:border-ink text-xs text-muted hover:text-ink cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Input
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="O pegá una URL de imagen (https://...)"
              className="text-xs"
            />
            <Button type="button" variant="secondary" size="md" onClick={addCustomUrl}>
              Agregar URL
            </Button>
          </div>
        </div>

        {/* Especificaciones clave-valor */}
        <div className="space-y-3 rounded-lg border border-line p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-ink">Especificaciones técnicas</p>
              <p className="text-xs text-muted">Se muestran como ficha técnica en el detalle del producto.</p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<LuPlus size={14} strokeWidth={1.5} />}
              onClick={() => setSpecRows((prev) => [...prev, { key: '', value: '' }])}
            >
              Agregar fila
            </Button>
          </div>

          <div className="space-y-2">
            {specRows.map((row, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                <Input
                  value={row.key}
                  onChange={(e) =>
                    setSpecRows((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, key: e.target.value } : r))
                    )
                  }
                  placeholder="Atributo (ej: Potencia)"
                  aria-label={`Nombre de especificación ${idx + 1}`}
                />
                <Input
                  value={row.value}
                  onChange={(e) =>
                    setSpecRows((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r))
                    )
                  }
                  placeholder="Valor (ej: 850 W)"
                  aria-label={`Valor de especificación ${idx + 1}`}
                />
                <button
                  type="button"
                  onClick={() => setSpecRows((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Eliminar especificación"
                  className="h-11 w-11 inline-flex items-center justify-center rounded-lg border border-line text-muted hover:text-danger hover:border-danger cursor-pointer"
                >
                  <LuTrash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="sticky bottom-0 bg-surface pt-4 pb-2 border-t border-line flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary-ink" loading={saving}>
            {isEditing ? 'Guardar cambios' : 'Crear producto'}
          </Button>
        </div>
      </form>
    </Drawer>
  );
}
