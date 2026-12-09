import { normalizeText } from './slug';
import type { Brand, Category, Product } from './types';

export interface SearchSuggestionsResult {
  products: Product[];
  categories: Category[];
  brands: Brand[];
}

export function searchCatalogSuggestions(
  query: string,
  products: Product[],
  categories: Category[],
  brands: Brand[],
  showBrands = true
): SearchSuggestionsResult {
  const q = normalizeText(query);
  if (!q || q.length < 2) {
    return { products: [], categories: [], brands: [] };
  }

  const brandById = new Map(brands.map((b) => [b.id, b]));
  const catById = new Map(categories.map((c) => [c.id, c]));

  const matchedProducts = products
    .filter((p) => {
      if (!p.published) return false;
      const brandName = p.brandId ? brandById.get(p.brandId)?.name ?? '' : '';
      const catName = catById.get(p.categoryId)?.name ?? '';
      const haystack = normalizeText(
        `${p.name} ${p.sku ?? ''} ${p.model ?? ''} ${brandName} ${catName}`
      );
      return haystack.includes(q);
    })
    .slice(0, 6);

  const matchedCategories = categories
    .filter((c) => c.active && normalizeText(`${c.name} ${c.description}`).includes(q))
    .slice(0, 4);

  const matchedBrands = showBrands
    ? brands
        .filter((b) => normalizeText(`${b.name} ${b.specialty ?? ''}`).includes(q))
        .slice(0, 4)
    : [];

  return {
    products: matchedProducts,
    categories: matchedCategories,
    brands: matchedBrands,
  };
}
