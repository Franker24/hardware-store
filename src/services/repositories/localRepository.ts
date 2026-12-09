import { createDemoSeed, type DemoSeedBundle } from '../../data/seed/seedData';
import {
  activityEventSchema,
  brandSchema,
  categorySchema,
  productSchema,
  promotionSchema,
  quoteRequestSchema,
  storeSchema,
  storeSettingsSchema,
} from '../../domain/schemas';
import type {
  ActivityEvent,
  Brand,
  Category,
  Product,
  Promotion,
  QuoteRequest,
  QuoteStatus,
  Store,
  StoreId,
  StoreSettings,
} from '../../domain/types';
import { buildStorageKey, clearStoreStorage, safeGetItem, safeSetItem } from '../storage';
import type {
  ActivityRepository,
  CatalogRepository,
  DemoResetRepository,
  QuoteRepository,
  SettingsRepository,
} from './interfaces';

function ensureSeeded(storeId: StoreId): DemoSeedBundle {
  const anchorKey = buildStorageKey(storeId, 'seed_anchor');
  let anchorIso = safeGetItem<string>(anchorKey);
  if (!anchorIso) {
    anchorIso = new Date().toISOString();
    safeSetItem(anchorKey, anchorIso);
  }
  const seed = createDemoSeed(new Date(anchorIso));

  const initIfMissing = <T>(entity: string, fallback: T): T => {
    const key = buildStorageKey(storeId, entity);
    const existing = safeGetItem<T>(key);
    if (existing !== null) return existing;
    safeSetItem(key, fallback);
    return fallback;
  };

  return {
    store: initIfMissing('store', seed.store),
    settings: initIfMissing('settings', seed.settings),
    categories: initIfMissing('categories', seed.categories),
    brands: initIfMissing('brands', seed.brands),
    products: initIfMissing('products', seed.products),
    promotions: initIfMissing('promotions', seed.promotions),
    quotes: initIfMissing('quotes', seed.quotes),
    activities: initIfMissing('activities', seed.activities),
  };
}

function writeEntity<T>(storeId: StoreId, entity: string, value: T): void {
  const result = safeSetItem(buildStorageKey(storeId, entity), value);
  if (!result.ok) {
    throw new Error(result.error);
  }
}

export class LocalRepository
  implements
    CatalogRepository,
    QuoteRepository,
    SettingsRepository,
    ActivityRepository,
    DemoResetRepository
{
  async getStore(storeId: StoreId): Promise<Store> {
    const bundle = ensureSeeded(storeId);
    return storeSchema.parse(bundle.store);
  }

  async listCategories(storeId: StoreId): Promise<Category[]> {
    const bundle = ensureSeeded(storeId);
    const parsed = bundle.categories
      .filter((c) => c.storeId === storeId)
      .map((c) => categorySchema.parse(c));
    return parsed.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async saveCategory(category: Category): Promise<Category> {
    const valid = categorySchema.parse(category);
    const list = await this.listCategories(valid.storeId);
    const idx = list.findIndex((c) => c.id === valid.id);
    const next = idx >= 0 ? list.map((c) => (c.id === valid.id ? valid : c)) : [...list, valid];
    writeEntity(valid.storeId, 'categories', next);
    return valid;
  }

  async saveCategoriesOrder(storeId: StoreId, categories: Category[]): Promise<Category[]> {
    const validated = categories
      .filter((c) => c.storeId === storeId)
      .map((c, idx) => categorySchema.parse({ ...c, sortOrder: idx + 1 }));
    writeEntity(storeId, 'categories', validated);
    return validated;
  }

  async deleteCategory(storeId: StoreId, id: string): Promise<void> {
    const products = await this.listProducts(storeId);
    const hasProducts = products.some((p) => p.categoryId === id);
    if (hasProducts) {
      throw new Error('No se puede eliminar una categoría que tiene productos asociados. Reasigná los productos primero.');
    }
    const list = await this.listCategories(storeId);
    const next = list.filter((c) => c.id !== id);
    writeEntity(storeId, 'categories', next);
  }

  async listBrands(storeId: StoreId): Promise<Brand[]> {
    const bundle = ensureSeeded(storeId);
    return bundle.brands
      .filter((b) => b.storeId === storeId)
      .map((b) => brandSchema.parse(b))
      .sort((a, b) => a.name.localeCompare(b.name, 'es-AR'));
  }

  async saveBrand(brand: Brand): Promise<Brand> {
    const valid = brandSchema.parse(brand);
    const list = await this.listBrands(valid.storeId);
    const idx = list.findIndex((b) => b.id === valid.id);
    const next = idx >= 0 ? list.map((b) => (b.id === valid.id ? valid : b)) : [...list, valid];
    writeEntity(valid.storeId, 'brands', next);
    return valid;
  }

  async deleteBrand(storeId: StoreId, id: string): Promise<void> {
    const products = await this.listProducts(storeId);
    if (products.some((p) => p.brandId === id)) {
      throw new Error('No se puede eliminar una marca que tiene productos asociados. Reasigná o quitá la marca de esos productos.');
    }
    const list = await this.listBrands(storeId);
    writeEntity(
      storeId,
      'brands',
      list.filter((b) => b.id !== id)
    );
  }

  async listProducts(storeId: StoreId): Promise<Product[]> {
    const bundle = ensureSeeded(storeId);
    return bundle.products
      .filter((p) => p.storeId === storeId)
      .map((p) => productSchema.parse(p));
  }

  async saveProduct(product: Product): Promise<Product> {
    const valid = productSchema.parse({
      ...product,
      updatedAt: new Date().toISOString(),
    });
    const list = await this.listProducts(valid.storeId);
    const idx = list.findIndex((p) => p.id === valid.id);
    const next = idx >= 0 ? list.map((p) => (p.id === valid.id ? valid : p)) : [valid, ...list];
    writeEntity(valid.storeId, 'products', next);
    return valid;
  }

  async deleteProduct(storeId: StoreId, id: string): Promise<void> {
    const list = await this.listProducts(storeId);
    writeEntity(
      storeId,
      'products',
      list.filter((p) => p.id !== id)
    );
  }

  async listPromotions(storeId: StoreId): Promise<Promotion[]> {
    const bundle = ensureSeeded(storeId);
    return bundle.promotions
      .filter((p) => p.storeId === storeId)
      .map((p) => promotionSchema.parse(p));
  }

  async savePromotion(promotion: Promotion): Promise<Promotion> {
    const valid = promotionSchema.parse(promotion);
    const list = await this.listPromotions(valid.storeId);
    const idx = list.findIndex((p) => p.id === valid.id);
    const next = idx >= 0 ? list.map((p) => (p.id === valid.id ? valid : p)) : [valid, ...list];
    writeEntity(valid.storeId, 'promotions', next);
    return valid;
  }

  async deletePromotion(storeId: StoreId, id: string): Promise<void> {
    const list = await this.listPromotions(storeId);
    writeEntity(
      storeId,
      'promotions',
      list.filter((p) => p.id !== id)
    );
  }

  async list(storeId: StoreId): Promise<QuoteRequest[]> {
    const bundle = ensureSeeded(storeId);
    return bundle.quotes
      .filter((q) => q.storeId === storeId)
      .map((q) => quoteRequestSchema.parse(q))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async create(
    draft: Omit<QuoteRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory'>
  ): Promise<QuoteRequest> {
    const now = new Date().toISOString();
    const created: QuoteRequest = quoteRequestSchema.parse({
      ...draft,
      id: `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      status: 'new',
      statusHistory: [{ status: 'new', changedAt: now }],
      createdAt: now,
      updatedAt: now,
    });
    const current = await this.list(created.storeId);
    writeEntity(created.storeId, 'quotes', [created, ...current]);
    return created;
  }

  async updateStatus(
    storeId: StoreId,
    id: string,
    status: QuoteStatus,
    note?: string
  ): Promise<QuoteRequest> {
    const current = await this.list(storeId);
    const target = current.find((q) => q.id === id);
    if (!target) {
      throw new Error('No se encontró la consulta solicitada.');
    }
    const now = new Date().toISOString();
    const updated: QuoteRequest = quoteRequestSchema.parse({
      ...target,
      status,
      internalNote: note !== undefined ? note : target.internalNote,
      statusHistory: [
        ...(target.statusHistory ?? []),
        { status, changedAt: now, note: note !== undefined ? note : undefined },
      ],
      updatedAt: now,
    });
    const next = current.map((q) => (q.id === id ? updated : q));
    writeEntity(storeId, 'quotes', next);
    return updated;
  }

  async getSettings(storeId: StoreId): Promise<StoreSettings> {
    const bundle = ensureSeeded(storeId);
    return storeSettingsSchema.parse(bundle.settings);
  }

  async saveSettings(settings: StoreSettings): Promise<StoreSettings> {
    const valid = storeSettingsSchema.parse(settings);
    writeEntity(valid.storeId, 'settings', valid);
    return valid;
  }

  async listActivities(storeId: StoreId): Promise<ActivityEvent[]> {
    const bundle = ensureSeeded(storeId);
    return bundle.activities
      .filter((a) => a.storeId === storeId)
      .map((a) => activityEventSchema.parse(a))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async appendActivity(event: Omit<ActivityEvent, 'id' | 'createdAt'>): Promise<ActivityEvent> {
    const created: ActivityEvent = activityEventSchema.parse({
      ...event,
      id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toISOString(),
    });
    const list = await this.listActivities(created.storeId);
    const next = [created, ...list].slice(0, 40);
    writeEntity(created.storeId, 'activities', next);
    return created;
  }

  async resetStore(storeId: StoreId): Promise<void> {
    clearStoreStorage(storeId);
    ensureSeeded(storeId);
  }
}

export const localRepository = new LocalRepository();
