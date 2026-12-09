import { LuArrowDown, LuArrowUp, LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useMemo, useState, type FormEvent } from 'react';
import { CategoryIcon } from '../../components/icons/CategoryIcon';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Drawer } from '../../components/ui/Drawer';
import { Field } from '../../components/ui/Field';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Switch } from '../../components/ui/Switch';
import { useStoreContext } from '../../context/StoreContext';
import { categorySchema } from '../../domain/schemas';
import { slugify } from '../../domain/slug';
import type { Category } from '../../domain/types';
import { useCatalogStore } from '../../stores/catalogStore';
import { useToastStore } from '../../stores/toastStore';

const ICON_OPTIONS = [
  { key: 'Hammer', label: 'Martillo / Manuales' },
  { key: 'Drill', label: 'Taladro / Eléctricas' },
  { key: 'Settings2', label: 'Accesorios y mechas' },
  { key: 'Nut', label: 'Tornillería / Fijaciones' },
  { key: 'Zap', label: 'Electricidad' },
  { key: 'Droplets', label: 'Plomería / Gas' },
  { key: 'PaintRoller', label: 'Pinturería' },
  { key: 'PaintBucket', label: 'Adhesivos y selladores' },
  { key: 'BrickWall', label: 'Construcción' },
  { key: 'HardHat', label: 'Seguridad industrial' },
  { key: 'Sprout', label: 'Jardín y riego' },
  { key: 'KeyRound', label: 'Cerrajeria y herrajes' },
];

export default function CategoriesAdminPage() {
  const { storeId } = useStoreContext();
  const categories = useCatalogStore((s) => s.categories);
  const products = useCatalogStore((s) => s.products);
  const saveCategory = useCatalogStore((s) => s.saveCategory);
  const reorderCategories = useCatalogStore((s) => s.reorderCategories);
  const deleteCategory = useCatalogStore((s) => s.deleteCategory);
  const pushToast = useToastStore((s) => s.push);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [iconKey, setIconKey] = useState('Hammer');
  const [parentId, setParentId] = useState<string>('');
  const [active, setActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const productCountByCat = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    });
    return map;
  }, [products]);

  const ordered = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const openNew = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setIconKey('Hammer');
    setParentId('');
    setActive(true);
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setIconKey(cat.iconKey ?? 'Hammer');
    setParentId(cat.parentId ?? '');
    setActive(cat.active);
    setErrors({});
    setDrawerOpen(true);
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= ordered.length) return;
    const copy = [...ordered];
    const [item] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, item);
    await reorderCategories(storeId, copy);
    pushToast({ title: 'Orden de categorías actualizado', variant: 'success' });
  };

  const handleToggleActive = async (cat: Category, nextActive: boolean) => {
    await saveCategory({ ...cat, active: nextActive });
    pushToast({
      title: `Categoría ${nextActive ? 'activada' : 'ocultada'}`,
      description: cat.name,
      variant: 'success',
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    const draft: Category = {
      id: editing?.id ?? `cat-${Date.now().toString(36)}`,
      storeId,
      name: name.trim(),
      slug: slugify(slug || name),
      description: description.trim(),
      iconKey,
      parentId: parentId || null,
      sortOrder: editing?.sortOrder ?? ordered.length + 1,
      active,
    };

    const parsed = categorySchema.safeParse(draft);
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
      await saveCategory(parsed.data);
      pushToast({
        title: editing ? 'Categoría actualizada' : 'Categoría creada',
        description: parsed.data.name,
        variant: 'success',
      });
      setDrawerOpen(false);
    } catch (err) {
      pushToast({
        title: 'Error al guardar categoría',
        description: err instanceof Error ? err.message : 'Verificá los datos.',
        variant: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    try {
      await deleteCategory(storeId, target.id);
      pushToast({
        title: `Categoría eliminada: ${target.name}`,
        variant: 'warning',
      });
    } catch (err) {
      pushToast({
        title: 'No se pudo eliminar',
        description: err instanceof Error ? err.message : 'Tiene productos asociados.',
        variant: 'danger',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-mono text-accent-ink mb-1">Estructura del catálogo</p>
          <h1 className="text-display-l text-ink">Categorías</h1>
          <p className="text-sm text-muted mt-1">
            Ordená rubros, editá descripciones o activá su visibilidad en el menú de la tienda.
          </p>
        </div>
        <Button
          variant="primary-ink"
          size="md"
          leftIcon={<LuPlus size={16} strokeWidth={1.5} />}
          onClick={openNew}
        >
          Nueva categoría
        </Button>
      </div>

      <div className="border border-line rounded-lg bg-surface divide-y divide-line">
        {ordered.map((cat, idx) => {
          const count = productCountByCat.get(cat.id) ?? 0;
          return (
            <div
              key={cat.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-paper/45 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg border border-line bg-paper flex items-center justify-center text-ink shrink-0">
                  <CategoryIcon iconKey={cat.iconKey} size={18} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted">#{idx + 1}</span>
                    <h2 className="font-medium text-sm text-ink">{cat.name}</h2>
                    <span className="font-mono text-xs text-muted">
                      ({count} {count === 1 ? 'producto' : 'productos'})
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-0.5 line-clamp-1">{cat.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={`Subir ${cat.name}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line text-ink hover:border-ink disabled:opacity-35 cursor-pointer"
                  >
                    <LuArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === ordered.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={`Bajar ${cat.name}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line text-ink hover:border-ink disabled:opacity-35 cursor-pointer"
                  >
                    <LuArrowDown size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    checked={cat.active}
                    onChange={(v) => handleToggleActive(cat, v)}
                    label={`Visibilidad de ${cat.name}`}
                  />
                  <span className="text-xs text-muted w-14">
                    {cat.active ? 'Visible' : 'Oculta'}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    aria-label={`Editar ${cat.name}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line hover:border-ink text-ink cursor-pointer"
                  >
                    <LuPencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(cat)}
                    aria-label={`Eliminar ${cat.name}`}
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

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Editar categoría' : 'Nueva categoría'}
        sizeClass="w-full max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Nombre" htmlFor="cat-name" required error={errors.name}>
            <Input
              id="cat-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editing) setSlug(slugify(e.target.value));
              }}
            />
          </Field>

          <Field label="URL amigable (slug)" htmlFor="cat-slug" required error={errors.slug}>
            <Input
              id="cat-slug"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="font-mono text-xs"
            />
          </Field>

          <Field label="Ícono de rubro" htmlFor="cat-icon">
            <Select id="cat-icon" value={iconKey} onChange={(e) => setIconKey(e.target.value)}>
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Categoría padre (opcional)" htmlFor="cat-parent">
            <Select id="cat-parent" value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">Ninguna (categoría principal)</option>
              {ordered
                .filter((c) => c.id !== editing?.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </Select>
          </Field>

          <Field label="Descripción" htmlFor="cat-desc" required error={errors.description}>
            <Textarea
              id="cat-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>

          <Checkbox
            id="cat-active"
            label="Visible en el menú y secciones de la tienda"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />

          <div className="pt-4 border-t border-line flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary-ink" loading={saving}>
              Guardar categoría
            </Button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title="¿Eliminar categoría?"
        message={`Se eliminará la categoría «${confirmDelete?.name}». Si tiene productos asociados, primero deberás reasignarlos.`}
        confirmLabel="Eliminar"
      />
    </div>
  );
}
