export type StoreId = string;
export type Money = number; // Pesos ARS enteros en la demo
export type Availability = 'available' | 'consult' | 'out_of_stock';
export type QuoteStatus = 'new' | 'contacted' | 'quoted' | 'closed' | 'discarded';
export type DeliveryPreference = 'pickup' | 'shipping' | 'undecided';
export type PromotionStatus = 'active' | 'scheduled' | 'expired' | 'inactive';

export interface Store {
  id: StoreId;
  slug: string;
  name: string;
  isDemo: boolean;
  createdAt: string;
}

export interface BusinessHour {
  days: string;
  open: string;
  close: string;
  closed?: boolean;
}

export interface StoreSettings {
  storeId: StoreId;
  displayName: string;
  tagline: string;
  logoSrc?: string;
  whatsapp?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  province?: string;
  directionsNote?: string;
  mapEmbedUrl?: string;
  hours: BusinessHour[];
  social: {
    instagram?: string;
    facebook?: string;
  };
  shipping: {
    enabled: boolean;
    note?: string;
  };
  pickup: {
    enabled: boolean;
    note?: string;
  };
  payment: {
    transferDiscountPercent?: number;
    installments?: {
      count: number;
      interestFree: boolean;
    };
  };
  showBrands: boolean;
}

export interface Category {
  id: string;
  storeId: StoreId;
  name: string;
  slug: string;
  description: string;
  iconKey?: string;
  imageSrc?: string;
  parentId?: string | null;
  sortOrder: number;
  active: boolean;
}

export interface Brand {
  id: string;
  storeId: StoreId;
  name: string;
  slug: string;
  specialty?: string;
  description?: string;
  logoSrc?: string;
  isReference: boolean;
}

export interface ProductImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  visualType?: string;
}

export interface Product {
  id: string;
  storeId: StoreId;
  categoryId: string;
  brandId?: string;
  name: string;
  slug: string;
  model?: string;
  sku?: string;
  description: string;
  images: ProductImage[];
  specifications: Record<string, string>;
  availability: Availability;
  stock?: number;
  lowStockThreshold?: number;
  regularPrice?: Money; // Ausente = "Consultar precio"
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  id: string;
  storeId: StoreId;
  title: string;
  slug: string;
  description?: string;
  productIds: string[];
  discountPercent: number;
  startAt: string;
  endAt: string;
  active: boolean;
  highlighted: boolean;
}

export interface QuoteItem {
  productId: string;
  productName: string;
  sku?: string;
  model?: string;
  brandName?: string;
  imageSrc?: string;
  visualType?: string;
  quantity: number;
  unitPriceRef?: Money;
}

export interface QuoteStatusEntry {
  status: QuoteStatus;
  changedAt: string;
  note?: string;
}

export interface QuoteRequest {
  id: string;
  storeId: StoreId;
  customerName: string;
  customerContact: string;
  message?: string;
  deliveryPreference?: DeliveryPreference;
  items: QuoteItem[];
  status: QuoteStatus;
  source: 'storefront' | 'seed';
  internalNote?: string;
  statusHistory?: QuoteStatusEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  storeId: StoreId;
  name: string;
  email: string;
  role: 'owner' | 'editor' | 'viewer';
}

export interface ActivityEvent {
  id: string;
  storeId: StoreId;
  entityType: 'product' | 'category' | 'brand' | 'promotion' | 'quote' | 'settings' | 'system';
  entityId?: string;
  action: string;
  summary: string;
  createdAt: string;
}

export interface PriceView {
  regular?: Money;
  sale?: Money;
  discountPercent?: number;
  transfer?: Money;
  installment?: {
    count: number;
    amount: Money;
    interestFree: boolean;
  };
  promotionId?: string;
  validUntil?: string;
}

export interface LeadInput {
  name: string;
  storeName: string;
  city: string;
  whatsapp: string;
  email?: string;
  catalogSize: string;
  interests: string[];
  message?: string;
  consent: boolean;
  websiteHoneypot?: string;
}
