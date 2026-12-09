import { useMemo } from 'react';
import { resolvePrice } from '../domain/pricing';
import type { PriceView, Product } from '../domain/types';
import { useCatalogStore } from '../stores/catalogStore';
import { useSettingsStore } from '../stores/settingsStore';

export function usePrice(product: Pick<Product, 'id' | 'regularPrice'>): PriceView {
  const promotions = useCatalogStore((s) => s.promotions);
  const payment = useSettingsStore((s) => s.settings?.payment);

  return useMemo(
    () => resolvePrice(product, promotions, payment ?? {}),
    [product, promotions, payment]
  );
}
