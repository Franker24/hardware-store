import { LuSlidersHorizontal, LuX } from 'react-icons/lu';
import { useMemo, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { Drawer } from '../../components/ui/Drawer';
import { Input } from '../../components/ui/Input';
import type { Availability } from '../../domain/types';
import { normalizeText } from '../../domain/slug';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { cn } from '../../utils/cn';

interface FilterValues {
  q: string;
  cat: string;
  marca: string;
  min: string;
  max: string;
  offersOnly: boolean;
  avail: Availability | '';
}

interface ProductFiltersProps {
  values: FilterValues;
  fixedCategoryId?: string;
  fixedBrandId?: string;
  onUpdate: (updates: Record<string, string | null>) => void;
  onClearAll: () => void;
}

export function ProductFilters({
  values,
  fixedCategoryId,
  fixedBrandId,
  onUpdate,
  onClearAll,
}: ProductFiltersProps) {
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const products = useCatalogStore((s) => s.products);
  const showBrands = useSettingsStore((s) => s.settings?.showBrands ?? true);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [brandSearch, setBrandSearch] = useState('');
  const [minDraft, setMinDraft] = useState(values.min);
  const [maxDraft, setMaxDraft] = useState(values.max);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const brandCounts = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      if (!p.published || !p.brandId) return;
      if (fixedCategoryId && p.categoryId !== fixedCategoryId) return;
      map.set(p.brandId, (map.get(p.brandId) ?? 0) + 1);
    });
    return map;
  }, [fixedCategoryId, products]);

  const filteredBrands = useMemo(() => {
    const q = normalizeText(brandSearch);
    return brands.filter((b) => {
      const count = brandCounts.get(b.id) ?? 0;
      if (count === 0) return false;
      if (!q) return true;
      return normalizeText(b.name).includes(q);
    });
  }, [brandCounts, brandSearch, brands]);

  const activeFilterCount =
    (values.cat && !fixedCategoryId ? 1 : 0) +
    (values.marca && !fixedBrandId ? 1 : 0) +
    (values.min ? 1 : 0) +
    (values.max ? 1 : 0) +
    (values.offersOnly ? 1 : 0) +
    (values.avail ? 1 : 0);

  const applyPrice = () => {
    onUpdate({
      min: minDraft.trim() || null,
      max: maxDraft.trim() || null,
    });
  };

  const filterBody = (
    <div className="space-y-6">
      {!fixedCategoryId && (
        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted mb-3">
            Categoría
          </h3>
          <div className="space-y-1 max-h-60 overflow-y-auto pr-1" data-lenis-prevent>
            <button
              type="button"
              onClick={() => onUpdate({ cat: null })}
              className={cn(
                'w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors cursor-pointer',
                !values.cat ? 'bg-ink text-paper font-medium' : 'text-ink hover:bg-paper-deep'
              )}
            >
              Todas las categorías
            </button>
            {activeCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onUpdate({ cat: c.id })}
                className={cn(
                  'w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors cursor-pointer truncate',
                  values.cat === c.id
                    ? 'bg-ink text-paper font-medium'
                    : 'text-ink hover:bg-paper-deep'
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {showBrands && !fixedBrandId && (
        <div className="pt-5 border-t border-line">
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted mb-2.5">
            Marca de referencia
          </h3>
          <Input
            type="search"
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            placeholder="Filtrar marcas..."
            aria-label="Filtrar marcas"
            className="h-9 text-xs mb-2.5"
          />
          <div className="space-y-1 max-h-52 overflow-y-auto pr-1" data-lenis-prevent>
            <button
              type="button"
              onClick={() => onUpdate({ marca: null })}
              className={cn(
                'w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-sm transition-colors cursor-pointer',
                !values.marca ? 'bg-ink text-paper font-medium' : 'text-ink hover:bg-paper-deep'
              )}
            >
              <span>Todas</span>
            </button>
            {filteredBrands.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onUpdate({ marca: b.id })}
                className={cn(
                  'w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-sm transition-colors cursor-pointer',
                  values.marca === b.id
                    ? 'bg-ink text-paper font-medium'
                    : 'text-ink hover:bg-paper-deep'
                )}
              >
                <span className="truncate">{b.name}</span>
                <span className="font-mono text-xs opacity-70 tabular-nums">
                  {brandCounts.get(b.id) ?? 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-5 border-t border-line">
        <h3 className="text-xs font-mono uppercase tracking-wider text-muted mb-3">
          Rango de precio (ARS)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            placeholder="Mínimo"
            aria-label="Precio mínimo"
            value={minDraft}
            onChange={(e) => setMinDraft(e.target.value)}
            className="h-10 font-mono text-xs"
          />
          <Input
            type="number"
            min={0}
            placeholder="Máximo"
            aria-label="Precio máximo"
            value={maxDraft}
            onChange={(e) => setMaxDraft(e.target.value)}
            className="h-10 font-mono text-xs"
          />
        </div>
        <Button variant="secondary" size="sm" onClick={applyPrice} className="mt-2.5 w-full">
          Aplicar precio
        </Button>
      </div>

      <div className="pt-5 border-t border-line space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-muted">
          Estado y promociones
        </h3>
        <Checkbox
          id="filter-offers-only"
          label="Solo productos en oferta"
          checked={values.offersOnly}
          onChange={(e) => onUpdate({ ofertas: e.target.checked ? '1' : null })}
        />
        <div className="space-y-1 pt-1">
          {[
            { value: '', label: 'Cualquier disponibilidad' },
            { value: 'available', label: 'Disponible' },
            { value: 'consult', label: 'A consultar' },
          ].map((opt) => (
            <button
              key={opt.value || 'all'}
              type="button"
              onClick={() => onUpdate({ disp: opt.value || null })}
              className={cn(
                'w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors cursor-pointer',
                values.avail === opt.value
                  ? 'bg-paper-deep text-ink font-medium'
                  : 'text-muted hover:text-ink'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <div className="pt-4 border-t border-line">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMinDraft('');
              setMaxDraft('');
              onClearAll();
            }}
            className="w-full justify-center text-accent-ink"
          >
            Limpiar filtros ({activeFilterCount})
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar fijo en flujo normal (sin movimiento al hacer scroll) */}
      <aside aria-label="Filtros del catálogo" className="hidden lg:block self-start">
        <div className="border-r border-line pr-6">{filterBody}</div>
      </aside>

      {/* Mobile trigger button */}
      <div className="lg:hidden">
        <Button
          variant="secondary"
          size="md"
          leftIcon={<LuSlidersHorizontal size={16} strokeWidth={1.5} />}
          onClick={() => setMobileOpen(true)}
          className="w-full sm:w-auto"
        >
          Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
        </Button>

        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          title="Filtrar productos"
          side="bottom"
        >
          {filterBody}
          <div className="mt-6 pt-4 border-t border-line">
            <Button
              variant="primary-ink"
              size="md"
              onClick={() => setMobileOpen(false)}
              className="w-full"
            >
              Ver resultados
            </Button>
          </div>
        </Drawer>
      </div>
    </>
  );
}

export function ActiveFilterChips({
  values,
  fixedCategoryId,
  fixedBrandId,
  onUpdate,
  onClearAll,
}: ProductFiltersProps) {
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);

  const chips: Array<{ key: string; label: string; clear: () => void }> = [];

  if (values.q) {
    chips.push({
      key: 'q',
      label: `Búsqueda: "${values.q}"`,
      clear: () => onUpdate({ q: null }),
    });
  }
  if (values.cat && !fixedCategoryId) {
    const name = categories.find((c) => c.id === values.cat)?.name ?? values.cat;
    chips.push({
      key: 'cat',
      label: `Categoría: ${name}`,
      clear: () => onUpdate({ cat: null }),
    });
  }
  if (values.marca && !fixedBrandId) {
    const name = brands.find((b) => b.id === values.marca)?.name ?? values.marca;
    chips.push({
      key: 'marca',
      label: `Marca: ${name}`,
      clear: () => onUpdate({ marca: null }),
    });
  }
  if (values.min || values.max) {
    chips.push({
      key: 'price',
      label: `Precio: ${values.min || '0'} – ${values.max || '∞'}`,
      clear: () => onUpdate({ min: null, max: null }),
    });
  }
  if (values.offersOnly) {
    chips.push({
      key: 'offers',
      label: 'En oferta',
      clear: () => onUpdate({ ofertas: null }),
    });
  }
  if (values.avail) {
    chips.push({
      key: 'avail',
      label: values.avail === 'available' ? 'Disponible' : 'A consultar',
      clear: () => onUpdate({ disp: null }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-5">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={c.clear}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-paper-deep border border-line text-xs text-ink hover:border-ink transition-colors cursor-pointer"
        >
          <span>{c.label}</span>
          <LuX size={13} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs font-medium text-accent-ink hover:underline underline-offset-4 ml-1 cursor-pointer"
      >
        Limpiar todo
      </button>
    </div>
  );
}
