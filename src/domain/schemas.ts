import { z } from 'zod';
import { slugify } from './slug';
import type { Product } from './types';

export const availabilitySchema = z.enum(['available', 'consult', 'out_of_stock']);
export const quoteStatusSchema = z.enum(['new', 'contacted', 'quoted', 'closed', 'discarded']);
export const deliveryPreferenceSchema = z.enum(['pickup', 'shipping', 'undecided']);

export const storeSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  isDemo: z.boolean(),
  createdAt: z.string(),
});

export const businessHourSchema = z.object({
  days: z.string().min(1),
  open: z.string(),
  close: z.string(),
  closed: z.boolean().optional(),
});

export const storeSettingsSchema = z.object({
  storeId: z.string().min(1),
  displayName: z.string().min(2, 'Ingresá el nombre del comercio'),
  tagline: z.string().min(2, 'Ingresá un eslogan o descripción breve'),
  logoSrc: z.string().optional(),
  whatsapp: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Correo inválido').or(z.literal('')).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  directionsNote: z.string().optional(),
  mapEmbedUrl: z.string().optional(),
  hours: z.array(businessHourSchema),
  social: z.object({
    instagram: z.string().optional(),
    facebook: z.string().optional(),
  }),
  shipping: z.object({
    enabled: z.boolean(),
    note: z.string().optional(),
  }),
  pickup: z.object({
    enabled: z.boolean(),
    note: z.string().optional(),
  }),
  payment: z.object({
    transferDiscountPercent: z.number().min(0).max(50).optional(),
    installments: z
      .object({
        count: z.number().int().min(1).max(24),
        interestFree: z.boolean(),
      })
      .optional(),
  }),
  showBrands: z.boolean(),
});

export const categorySchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  name: z.string().min(2, 'Ingresá un nombre para la categoría'),
  slug: z.string().min(2),
  description: z.string().min(4, 'Ingresá una descripción breve'),
  iconKey: z.string().optional(),
  imageSrc: z.string().optional(),
  parentId: z.string().nullable().optional(),
  sortOrder: z.number().int().min(0),
  active: z.boolean(),
});

export const brandSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  name: z.string().min(2, 'Ingresá el nombre de la marca'),
  slug: z.string().min(2),
  specialty: z.string().optional(),
  description: z.string().optional(),
  logoSrc: z.string().optional(),
  isReference: z.boolean(),
});

export const productImageSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  width: z.number().positive(),
  height: z.number().positive(),
  visualType: z.string().optional(),
});

export const productSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  categoryId: z.string().min(1, 'Seleccioná una categoría'),
  brandId: z.string().optional(),
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  slug: z.string().min(2),
  model: z.string().optional(),
  sku: z.string().optional(),
  description: z.string().min(8, 'Ingresá una descripción clara del producto'),
  images: z.array(productImageSchema).min(1, 'Agregá al menos una imagen'),
  specifications: z.record(z.string(), z.string()),
  availability: availabilitySchema,
  stock: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  regularPrice: z.number().positive('El precio debe ser mayor a 0').optional(),
  featured: z.boolean(),
  published: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const promotionSchema = z
  .object({
    id: z.string().min(1),
    storeId: z.string().min(1),
    title: z.string().min(3, 'Ingresá un título para la oferta'),
    slug: z.string().min(2),
    description: z.string().optional(),
    productIds: z.array(z.string()).min(1, 'Seleccioná al menos un producto'),
    discountPercent: z.number().min(1, 'Mínimo 1%').max(90, 'Máximo 90%'),
    startAt: z.string().min(1, 'Indicá fecha de inicio'),
    endAt: z.string().min(1, 'Indicá fecha de fin'),
    active: z.boolean(),
    highlighted: z.boolean(),
  })
  .refine((data) => new Date(data.endAt).getTime() > new Date(data.startAt).getTime(), {
    message: 'La fecha de fin debe ser posterior a la fecha de inicio',
    path: ['endAt'],
  });

export const quoteItemSchema = z.object({
  productId: z.string().min(1),
  productName: z.string().min(1),
  sku: z.string().optional(),
  model: z.string().optional(),
  brandName: z.string().optional(),
  imageSrc: z.string().optional(),
  visualType: z.string().optional(),
  quantity: z.number().int().min(1).max(999),
  unitPriceRef: z.number().positive().optional(),
});

export const quoteRequestSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  customerName: z.string().min(2),
  customerContact: z.string().min(4),
  message: z.string().optional(),
  deliveryPreference: deliveryPreferenceSchema.optional(),
  items: z.array(quoteItemSchema).min(1),
  status: quoteStatusSchema,
  source: z.enum(['storefront', 'seed']),
  internalNote: z.string().optional(),
  statusHistory: z
    .array(
      z.object({
        status: quoteStatusSchema,
        changedAt: z.string(),
        note: z.string().optional(),
      })
    )
    .optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const activityEventSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  entityType: z.enum(['product', 'category', 'brand', 'promotion', 'quote', 'settings', 'system']),
  entityId: z.string().optional(),
  action: z.string().min(1),
  summary: z.string().min(1),
  createdAt: z.string(),
});

export const quoteFormSchema = z.object({
  customerName: z.string().trim().min(2, 'Ingresá tu nombre o razón social'),
  customerContact: z
    .string()
    .trim()
    .min(6, 'Ingresá un teléfono, WhatsApp o correo de contacto'),
  deliveryPreference: deliveryPreferenceSchema,
  message: z.string().trim().max(500, 'Máximo 500 caracteres').optional(),
  consent: z.boolean().refine((v) => v === true, {
    message: 'Confirmá que entendés que esta tienda es una demostración',
  }),
});

export const proposalFormSchema = z.object({
  name: z.string().trim().min(2, 'Ingresá tu nombre y apellido'),
  storeName: z.string().trim().min(2, 'Ingresá el nombre de tu ferretería'),
  city: z.string().trim().min(2, 'Ingresá tu localidad o provincia'),
  whatsapp: z
    .string()
    .trim()
    .min(8, 'Ingresá un número de WhatsApp válido'),
  email: z
    .string()
    .trim()
    .email('Ingresá un correo válido')
    .or(z.literal(''))
    .optional(),
  catalogSize: z.string().min(1, 'Seleccioná un tamaño estimado de catálogo'),
  interests: z.array(z.string()).min(1, 'Elegí al menos una opción de interés'),
  message: z.string().trim().max(600, 'Máximo 600 caracteres').optional(),
  consent: z.boolean().refine((v) => v === true, {
    message: 'Necesitamos tu consentimiento para contactarte por esta solicitud',
  }),
  websiteHoneypot: z.string().optional(),
});

// Mapper explícito para el legacy product_schema plano del JSON maestro
export const legacyFlatProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  category_id: z.string(),
  description: z.string(),
  image: z.string(),
  brand: z.string(),
  availability: z.string(),
  model: z.string().optional(),
  sku: z.string().optional(),
  specifications: z.record(z.string(), z.string()).optional(),
  regular_price: z.number().optional(),
});

export function mapImportedProduct(
  raw: z.infer<typeof legacyFlatProductSchema>,
  storeId: string,
  brandId?: string
): Product {
  const now = new Date().toISOString();
  const availability =
    raw.availability === 'available' || raw.availability === 'Disponible'
      ? 'available'
      : raw.availability === 'out_of_stock' || raw.availability === 'Sin stock'
        ? 'out_of_stock'
        : 'consult';

  return {
    id: raw.id,
    storeId,
    categoryId: raw.category_id,
    brandId,
    name: raw.name,
    slug: slugify(`${raw.name}-${raw.model ?? raw.id}`),
    model: raw.model,
    sku: raw.sku,
    description: raw.description,
    images: [{ src: raw.image, alt: raw.name, width: 800, height: 800 }],
    specifications: raw.specifications ?? {},
    availability,
    regularPrice: raw.regular_price,
    featured: false,
    published: true,
    createdAt: now,
    updatedAt: now,
  };
}
