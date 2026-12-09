import { create } from 'zustand';
import type {
  ActivityEvent,
  Brand,
  Category,
  Product,
  Promotion,
  Store,
  StoreId,
} from '../domain/types';
import { localRepository } from '../services/repositories/localRepository';

interface CatalogState {
  store: Store | null;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  promotions: Promotion[];
  activities: ActivityEvent[];
  loading: boolean;
  error: string | null;
  hydratedStoreId: StoreId | null;

  hydrate: (storeId: StoreId, force?: boolean) => Promise<void>;
  refreshActivities: (storeId: StoreId) => Promise<void>;

  saveProduct: (product: Product, activitySummary?: string) => Promise<Product>;
  deleteProduct: (storeId: StoreId, id: string, productName?: string) => Promise<void>;
  bulkUpdatePublished: (storeId: StoreId, ids: string[], published: boolean) => Promise<void>;
  bulkDeleteProducts: (storeId: StoreId, ids: string[]) => Promise<void>;

  saveCategory: (category: Category) => Promise<Category>;
  reorderCategories: (storeId: StoreId, categories: Category[]) => Promise<void>;
  deleteCategory: (storeId: StoreId, id: string) => Promise<void>;

  saveBrand: (brand: Brand) => Promise<Brand>;
  deleteBrand: (storeId: StoreId, id: string) => Promise<void>;

  savePromotion: (promotion: Promotion) => Promise<Promotion>;
  deletePromotion: (storeId: StoreId, id: string) => Promise<void>;

  recordActivity: (event: Omit<ActivityEvent, 'id' | 'createdAt'>) => Promise<void>;
  resetDemo: (storeId: StoreId) => Promise<void>;
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  store: null,
  categories: [],
  brands: [],
  products: [],
  promotions: [],
  activities: [],
  loading: false,
  error: null,
  hydratedStoreId: null,

  hydrate: async (storeId, force = false) => {
    const current = get();
    if (!force && current.hydratedStoreId === storeId && current.products.length > 0) {
      return;
    }
    set({ loading: true, error: null });
    try {
      const [store, categories, brands, products, promotions, activities] = await Promise.all([
        localRepository.getStore(storeId),
        localRepository.listCategories(storeId),
        localRepository.listBrands(storeId),
        localRepository.listProducts(storeId),
        localRepository.listPromotions(storeId),
        localRepository.listActivities(storeId),
      ]);
      set({
        store,
        categories,
        brands,
        products,
        promotions,
        activities,
        loading: false,
        hydratedStoreId: storeId,
      });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'No se pudieron cargar los datos del catálogo.',
      });
    }
  },

  refreshActivities: async (storeId) => {
    const activities = await localRepository.listActivities(storeId);
    set({ activities });
  },

  recordActivity: async (event) => {
    const created = await localRepository.appendActivity(event);
    set((state) => ({
      activities: [created, ...state.activities].slice(0, 40),
    }));
  },

  saveProduct: async (product, activitySummary) => {
    const exists = get().products.some((p) => p.id === product.id);
    const saved = await localRepository.saveProduct(product);
    set((state) => ({
      products: exists
        ? state.products.map((p) => (p.id === saved.id ? saved : p))
        : [saved, ...state.products],
    }));
    await get().recordActivity({
      storeId: saved.storeId,
      entityType: 'product',
      entityId: saved.id,
      action: exists ? 'updated' : 'created',
      summary: activitySummary ?? `${exists ? 'Actualizado' : 'Creado'} producto: ${saved.name}`,
    });
    return saved;
  },

  deleteProduct: async (storeId, id, productName) => {
    await localRepository.deleteProduct(storeId, id);
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
    }));
    await get().recordActivity({
      storeId,
      entityType: 'product',
      entityId: id,
      action: 'deleted',
      summary: `Eliminado producto: ${productName ?? id}`,
    });
  },

  bulkUpdatePublished: async (storeId, ids, published) => {
    const targets = get().products.filter((p) => p.storeId === storeId && ids.includes(p.id));
    await Promise.all(
      targets.map((p) => localRepository.saveProduct({ ...p, published }))
    );
    const updatedProducts = await localRepository.listProducts(storeId);
    set({ products: updatedProducts });
    await get().recordActivity({
      storeId,
      entityType: 'product',
      action: published ? 'bulk_published' : 'bulk_unpublished',
      summary: `${targets.length} productos ${published ? 'publicados' : 'pasados a borrador'}`,
    });
  },

  bulkDeleteProducts: async (storeId, ids) => {
    await Promise.all(ids.map((id) => localRepository.deleteProduct(storeId, id)));
    set((state) => ({
      products: state.products.filter((p) => !ids.includes(p.id)),
    }));
    await get().recordActivity({
      storeId,
      entityType: 'product',
      action: 'bulk_deleted',
      summary: `Eliminados ${ids.length} productos seleccionados`,
    });
  },

  saveCategory: async (category) => {
    const exists = get().categories.some((c) => c.id === category.id);
    const saved = await localRepository.saveCategory(category);
    const ordered = await localRepository.listCategories(saved.storeId);
    set({ categories: ordered });
    await get().recordActivity({
      storeId: saved.storeId,
      entityType: 'category',
      entityId: saved.id,
      action: exists ? 'updated' : 'created',
      summary: `${exists ? 'Actualizada' : 'Creada'} categoría: ${saved.name}`,
    });
    return saved;
  },

  reorderCategories: async (storeId, categories) => {
    const updated = await localRepository.saveCategoriesOrder(storeId, categories);
    set({ categories: updated });
    await get().recordActivity({
      storeId,
      entityType: 'category',
      action: 'reordered',
      summary: 'Orden de categorías actualizado',
    });
  },

  deleteCategory: async (storeId, id) => {
    const cat = get().categories.find((c) => c.id === id);
    await localRepository.deleteCategory(storeId, id);
    set((state) => ({
      categories: state.categories.filter((c) => c.id !== id),
    }));
    await get().recordActivity({
      storeId,
      entityType: 'category',
      entityId: id,
      action: 'deleted',
      summary: `Eliminada categoría: ${cat?.name ?? id}`,
    });
  },

  saveBrand: async (brand) => {
    const exists = get().brands.some((b) => b.id === brand.id);
    const saved = await localRepository.saveBrand(brand);
    const list = await localRepository.listBrands(saved.storeId);
    set({ brands: list });
    await get().recordActivity({
      storeId: saved.storeId,
      entityType: 'brand',
      entityId: saved.id,
      action: exists ? 'updated' : 'created',
      summary: `${exists ? 'Actualizada' : 'Creada'} marca de referencia: ${saved.name}`,
    });
    return saved;
  },

  deleteBrand: async (storeId, id) => {
    const brand = get().brands.find((b) => b.id === id);
    await localRepository.deleteBrand(storeId, id);
    set((state) => ({
      brands: state.brands.filter((b) => b.id !== id),
    }));
    await get().recordActivity({
      storeId,
      entityType: 'brand',
      entityId: id,
      action: 'deleted',
      summary: `Eliminada marca: ${brand?.name ?? id}`,
    });
  },

  savePromotion: async (promotion) => {
    const exists = get().promotions.some((p) => p.id === promotion.id);
    const saved = await localRepository.savePromotion(promotion);
    set((state) => ({
      promotions: exists
        ? state.promotions.map((p) => (p.id === saved.id ? saved : p))
        : [saved, ...state.promotions],
    }));
    await get().recordActivity({
      storeId: saved.storeId,
      entityType: 'promotion',
      entityId: saved.id,
      action: exists ? 'updated' : 'created',
      summary: `${exists ? 'Actualizada' : 'Creada'} oferta: ${saved.title} (${saved.discountPercent}% OFF)`,
    });
    return saved;
  },

  deletePromotion: async (storeId, id) => {
    const promo = get().promotions.find((p) => p.id === id);
    await localRepository.deletePromotion(storeId, id);
    set((state) => ({
      promotions: state.promotions.filter((p) => p.id !== id),
    }));
    await get().recordActivity({
      storeId,
      entityType: 'promotion',
      entityId: id,
      action: 'deleted',
      summary: `Eliminada oferta: ${promo?.title ?? id}`,
    });
  },

  resetDemo: async (storeId) => {
    set({ loading: true });
    await localRepository.resetStore(storeId);
    await get().hydrate(storeId, true);
  },
}));
