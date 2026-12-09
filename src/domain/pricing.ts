import type { Availability, PriceView, Product, Promotion, PromotionStatus, StoreSettings } from './types';

export function getPromotionStatus(promo: Promotion, now: Date = new Date()): PromotionStatus {
  if (!promo.active) return 'inactive';
  const start = new Date(promo.startAt).getTime();
  const end = new Date(promo.endAt).getTime();
  const current = now.getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 'inactive';
  if (current < start) return 'scheduled';
  if (current > end) return 'expired';
  return 'active';
}

export function isPromotionActive(promo: Promotion, now: Date = new Date()): boolean {
  return getPromotionStatus(promo, now) === 'active';
}

export function resolvePrice(
  product: Pick<Product, 'id' | 'regularPrice'>,
  promotions: Promotion[],
  payment: StoreSettings['payment'],
  now: Date = new Date()
): PriceView {
  if (typeof product.regularPrice !== 'number' || product.regularPrice <= 0) {
    return {};
  }

  const regular = Math.round(product.regularPrice);

  // Buscar promociones vigentes que incluyan este producto y tomar la de mayor descuento
  const matchingActive = promotions.filter(
    (p) => isPromotionActive(p, now) && p.productIds.includes(product.id)
  );

  let bestPromo: Promotion | undefined;
  for (const promo of matchingActive) {
    if (!bestPromo || promo.discountPercent > bestPromo.discountPercent) {
      bestPromo = promo;
    }
  }

  const discountPercent = bestPromo ? bestPromo.discountPercent : undefined;
  const sale = discountPercent ? Math.round(regular * (1 - discountPercent / 100)) : undefined;
  const basePrice = sale ?? regular;

  const transferPercent = payment.transferDiscountPercent;
  const transfer =
    typeof transferPercent === 'number' && transferPercent > 0
      ? Math.round(basePrice * (1 - transferPercent / 100))
      : undefined;

  const installmentsConfig = payment.installments;
  const installment =
    installmentsConfig && installmentsConfig.count > 1
      ? {
          count: installmentsConfig.count,
          amount: Math.round(basePrice / installmentsConfig.count),
          interestFree: installmentsConfig.interestFree,
        }
      : undefined;

  return {
    regular,
    sale,
    discountPercent,
    transfer,
    installment,
    promotionId: bestPromo?.id,
    validUntil: bestPromo?.endAt,
  };
}

export function getPublicAvailability(product: Pick<Product, 'availability' | 'stock'>): Availability {
  if (product.availability === 'out_of_stock') return 'out_of_stock';
  if (typeof product.stock === 'number' && product.stock === 0 && product.availability === 'available') {
    return 'consult';
  }
  return product.availability;
}

export function isLowStock(product: Pick<Product, 'stock' | 'lowStockThreshold' | 'availability'>): boolean {
  if (product.availability === 'out_of_stock') return false;
  if (typeof product.stock !== 'number') return false;
  const threshold = product.lowStockThreshold ?? 5;
  return product.stock > 0 && product.stock <= threshold;
}
