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

export interface CatalogRepository {
  getStore(storeId: StoreId): Promise<Store>;
  listCategories(storeId: StoreId): Promise<Category[]>;
  saveCategory(category: Category): Promise<Category>;
  saveCategoriesOrder(storeId: StoreId, categories: Category[]): Promise<Category[]>;
  deleteCategory(storeId: StoreId, id: string): Promise<void>;

  listBrands(storeId: StoreId): Promise<Brand[]>;
  saveBrand(brand: Brand): Promise<Brand>;
  deleteBrand(storeId: StoreId, id: string): Promise<void>;

  listProducts(storeId: StoreId): Promise<Product[]>;
  saveProduct(product: Product): Promise<Product>;
  deleteProduct(storeId: StoreId, id: string): Promise<void>;

  listPromotions(storeId: StoreId): Promise<Promotion[]>;
  savePromotion(promotion: Promotion): Promise<Promotion>;
  deletePromotion(storeId: StoreId, id: string): Promise<void>;
}

export interface QuoteRepository {
  list(storeId: StoreId): Promise<QuoteRequest[]>;
  create(
    draft: Omit<QuoteRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory'>
  ): Promise<QuoteRequest>;
  updateStatus(
    storeId: StoreId,
    id: string,
    status: QuoteStatus,
    note?: string
  ): Promise<QuoteRequest>;
}

export interface SettingsRepository {
  getSettings(storeId: StoreId): Promise<StoreSettings>;
  saveSettings(settings: StoreSettings): Promise<StoreSettings>;
}

export interface ActivityRepository {
  listActivities(storeId: StoreId): Promise<ActivityEvent[]>;
  appendActivity(event: Omit<ActivityEvent, 'id' | 'createdAt'>): Promise<ActivityEvent>;
}

export interface DemoResetRepository {
  resetStore(storeId: StoreId): Promise<void>;
}
