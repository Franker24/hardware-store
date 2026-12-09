import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getPublicAvailability, resolvePrice } from '../domain/pricing';
import { normalizeText } from '../domain/slug';
import type { Availability, PriceView, Product } from '../domain/types';
import { useCatalogStore } from '../stores/catalogStore';
import { useSettingsStore } from '../stores/settingsStore';

export type CatalogSort =
  | 'relevance'
  | 'price_asc'
  | 'price_desc'
  | 'name_asc'
  | 'newest'
  | 'discount_desc';

export interface ProductWithDerived {
  product: Product;
  price: PriceView;
  publicAvailability: Availability;
  categoryName: string;
  brandName?: string;
}

const PAGE_SIZE = 24;

export function useCatalogQuery(options?: { fixedCategoryId?: string; fixedBrandId?: string }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const promotions = useCatalogStore((s) => s.promotions);
  const loading = useCatalogStore((s) => s.loading);
  const payment = useSettingsStore((s) => s.settings?.payment);

  const q = searchParams.get('q') ?? '';
  const cat = options?.fixedCategoryId ?? (searchParams.get('cat') ?? '');
  const marca = options?.fixedBrandId ?? (searchParams.get('marca') ?? '');
  const minStr = searchParams.get('min') ?? '';
  const maxStr = searchParams.get('max') ?? '';
  const offersOnly = searchParams.get('ofertas') === '1';
  const avail = (searchParams.get('disp') ?? '') as Availability | '';
  const sort = (searchParams.get('orden') ?? 'relevance') as CatalogSort;
  const page = Math.max(1, Number(searchParams.get('pagina') ?? '1') || 1);

  const updateParam = (updates: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === '') {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    if (resetPage && !('pagina' in updates)) {
      next.delete('pagina');
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    setSearchParams(next, { replace: true });
  };

  const derived = useMemo<ProductWithDerived[]>(() => {
    const activeCatIds = new Set(categories.filter((c) => c.active).map((c) => c.id));
    const catMap = new Map(categories.map((c) => [c.id, c]));
    const brandMap = new Map(brands.map((b) => [b.id, b]));
    const now = new Date();

    const normalizedQ = normalizeText(q);
    const minVal = minStr ? Number(minStr) : undefined;
    const maxVal = maxStr ? Number(maxStr) : undefined;

    const list: ProductWithDerived[] = [];

    for (const product of products) {
      if (!product.published) continue;
      if (!activeCatIds.has(product.categoryId)) continue;

      if (cat && product.categoryId !== cat) continue;
      if (marca && product.brandId !== marca) continue;

      const publicAvailability = getPublicAvailability(product);
      if (avail && publicAvailability !== avail) continue;

      const price = resolvePrice(product, promotions, payment ?? {}, now);
      if (offersOnly && !price.discountPercent) continue;

      const effectivePrice = price.sale ?? price.regular;
      if (typeof minVal === 'number' && !Number.isNaN(minVal)) {
        if (effectivePrice === undefined || effectivePrice < minVal) continue;
      }
      if (typeof maxVal === 'number' && !Number.isNaN(maxVal)) {
        if (effectivePrice === undefined || effectivePrice > maxVal) continue;
      }

      const categoryName = catMap.get(product.categoryId)?.name ?? '';
      const brandName = product.brandId ? brandMap.get(product.brandId)?.name : undefined;

      if (normalizedQ) {
        const haystack = normalizeText(
          `${product.name} ${product.sku ?? ''} ${product.model ?? ''} ${brandName ?? ''} ${categoryName}`
        );
        if (!haystack.includes(normalizedQ)) continue;
      }

      list.push({
        product,
        price,
        publicAvailability,
        categoryName,
        brandName,
      });
    }

    list.sort((a, b) => {
      switch (sort) {
        case 'price_asc': {
          const pa = a.price.sale ?? a.price.regular ?? Number.MAX_SAFE_INTEGER;
          const pb = b.price.sale ?? b.price.regular ?? Number.MAX_SAFE_INTEGER;
          return pa - pb;
        }
        case 'price_desc': {
          const pa = a.price.sale ?? a.price.regular ?? -1;
          const pb = b.price.sale ?? b.price.regular ?? -1;
          return pb - pa;
        }
        case 'name_asc':
          return a.product.name.localeCompare(b.product.name, 'es-AR');
        case 'newest':
          return new Date(b.product.createdAt).getTime() - new Date(a.product.createdAt).getTime();
        case 'discount_desc':
          return (b.price.discountPercent ?? 0) - (a.price.discountPercent ?? 0);
        case 'relevance':
        default: {
          if (a.product.featured !== b.product.featured) {
            return a.product.featured ? -1 : 1;
          }
          return (b.price.discountPercent ?? 0) - (a.price.discountPercent ?? 0);
        }
      }
    });

    return list;
  }, [avail, brands, cat, categories, marca, maxStr, minStr, offersOnly, payment, products, promotions, q, sort]);

  const visibleCount = page * PAGE_SIZE;
  const visibleItems = derived.slice(0, visibleCount);
  const hasMore = derived.length > visibleCount;

  const loadMore = () => {
    updateParam({ pagina: String(page + 1) }, false);
  };

  return {
    loading,
    filters: { q, cat, marca, min: minStr, max: maxStr, offersOnly, avail, sort, page },
    items: visibleItems,
    totalCount: derived.length,
    hasMore,
    loadMore,
    updateParam,
    clearAllFilters,
  };
}
