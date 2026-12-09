import { LuSearch, LuX } from 'react-icons/lu';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchCatalogSuggestions } from '../../domain/search';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useStorePaths } from '../../hooks/useStorePaths';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { cn } from '../../utils/cn';
import { ProductImage } from '../../components/ui/ProductImage';

interface SearchBarProps {
  placeholder?: string;
  size?: 'sm' | 'lg';
  className?: string;
  onSubmitted?: () => void;
  autoFocus?: boolean;
}

export function SearchBar({
  placeholder = 'Buscar por producto, código o marca...',
  size = 'sm',
  className,
  onSubmitted,
  autoFocus = false,
}: SearchBarProps) {
  const navigate = useNavigate();
  const paths = useStorePaths();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const showBrands = useSettingsStore((s) => s.settings?.showBrands ?? true);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const debounced = useDebouncedValue(query, 160);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(
    () => searchCatalogSuggestions(debounced, products, categories, brands, showBrands),
    [brands, categories, debounced, products, showBrands]
  );

  const flatOptions = useMemo(() => {
    const items: Array<{ label: string; to: string; kind: string }> = [];
    suggestions.products.forEach((p) =>
      items.push({ label: p.name, to: paths.product(p.slug), kind: 'product' })
    );
    suggestions.categories.forEach((c) =>
      items.push({ label: c.name, to: paths.category(c.slug), kind: 'category' })
    );
    suggestions.brands.forEach((b) =>
      items.push({ label: b.name, to: paths.brand(b.slug), kind: 'brand' })
    );
    return items;
  }, [paths, suggestions]);

  const hasResults = flatOptions.length > 0;

  const goToSearch = (value: string) => {
    const trimmed = value.trim();
    setOpen(false);
    onSubmitted?.();
    if (trimmed) {
      navigate(`${paths.products}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(paths.products);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setActiveIdx(-1);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIdx((prev) => (prev + 1 < flatOptions.length ? prev + 1 : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      setActiveIdx((prev) => (prev - 1 >= 0 ? prev - 1 : flatOptions.length - 1));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (open && activeIdx >= 0 && flatOptions[activeIdx]) {
        setOpen(false);
        onSubmitted?.();
        navigate(flatOptions[activeIdx].to);
      } else {
        goToSearch(query);
      }
    }
  };

  const listboxId = 'pf-search-suggestions';

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          goToSearch(query);
        }}
        className="relative"
      >
        <LuSearch
          size={size === 'lg' ? 18 : 16}
          strokeWidth={1.5}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open && debounced.trim().length >= 2}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-label="Buscar herramientas y productos"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIdx(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            'w-full rounded-lg bg-surface border border-line text-ink placeholder:text-muted-soft/90 focus:border-accent-ink focus:outline-none transition-colors',
            size === 'lg' ? 'h-12 pl-10 pr-24 text-sm' : 'h-10 pl-9 pr-9 text-sm'
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveIdx(-1);
              inputRef.current?.focus();
            }}
            aria-label="Limpiar búsqueda"
            className={cn(
              'absolute top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center rounded text-muted hover:text-ink cursor-pointer',
              size === 'lg' ? 'right-20' : 'right-1.5'
            )}
          >
            <LuX size={15} strokeWidth={1.5} />
          </button>
        )}
        {size === 'lg' && (
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 bottom-1.5 px-3.5 rounded-md bg-ink text-paper text-xs font-medium hover:bg-accent hover:text-ink transition-colors cursor-pointer"
          >
            Buscar
          </button>
        )}
      </form>

      {open && debounced.trim().length >= 2 && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl border border-line bg-surface shadow-xl overflow-hidden max-h-[70dvh] overflow-y-auto"
          data-lenis-prevent
        >
          {!hasResults ? (
            <div className="p-4 text-sm text-muted">
              No encontramos coincidencias para «{debounced}».{' '}
              <button
                type="button"
                onClick={() => goToSearch(query)}
                className="text-accent-ink font-medium underline underline-offset-4 cursor-pointer"
              >
                Ver todo el catálogo
              </button>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {suggestions.products.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-muted">
                    Productos
                  </p>
                  {suggestions.products.map((p) => {
                    const globalIdx = flatOptions.findIndex(
                      (o) => o.kind === 'product' && o.to === paths.product(p.slug)
                    );
                    const isActive = globalIdx === activeIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          setOpen(false);
                          onSubmitted?.();
                          navigate(paths.product(p.slug));
                        }}
                        className={cn(
                          'w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer',
                          isActive ? 'bg-paper-deep' : 'hover:bg-paper/60'
                        )}
                      >
                        <div className="w-10 h-10 shrink-0 rounded overflow-hidden">
                          <ProductImage
                            src={p.images[0]?.src}
                            alt={p.name}
                            visualType={p.images[0]?.visualType}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink truncate">{p.name}</p>
                          <p className="text-xs font-mono text-muted truncate">
                            {p.sku ?? p.model ?? 'Catálogo'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {suggestions.categories.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-muted">
                    Categorías
                  </p>
                  {suggestions.categories.map((c) => {
                    const globalIdx = flatOptions.findIndex(
                      (o) => o.kind === 'category' && o.to === paths.category(c.slug)
                    );
                    const isActive = globalIdx === activeIdx;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          setOpen(false);
                          onSubmitted?.();
                          navigate(paths.category(c.slug));
                        }}
                        className={cn(
                          'w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-sm transition-colors cursor-pointer',
                          isActive ? 'bg-paper-deep' : 'hover:bg-paper/60'
                        )}
                      >
                        <span className="font-medium text-ink">{c.name}</span>
                        <span className="text-xs text-muted">Categoría</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {suggestions.brands.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-muted">
                    Marcas de referencia
                  </p>
                  {suggestions.brands.map((b) => {
                    const globalIdx = flatOptions.findIndex(
                      (o) => o.kind === 'brand' && o.to === paths.brand(b.slug)
                    );
                    const isActive = globalIdx === activeIdx;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          setOpen(false);
                          onSubmitted?.();
                          navigate(paths.brand(b.slug));
                        }}
                        className={cn(
                          'w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-sm transition-colors cursor-pointer',
                          isActive ? 'bg-paper-deep' : 'hover:bg-paper/60'
                        )}
                      >
                        <span className="font-medium text-ink">{b.name}</span>
                        <span className="text-xs text-muted">Marca</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => goToSearch(query)}
                className="w-full px-4 py-2.5 text-left text-xs font-medium text-accent-ink hover:bg-paper/60 transition-colors cursor-pointer"
              >
                Ver todos los resultados para «{debounced}» →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
