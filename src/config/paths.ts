export interface StorePaths {
  base: string;
  home: string;
  products: string;
  category: (slug: string) => string;
  product: (slug: string) => string;
  offers: string;
  brands: string;
  brand: (slug: string) => string;
  quote: string;
  location: string;
  admin: string;
  adminProducts: string;
  adminCategories: string;
  adminBrands: string;
  adminOffers: string;
  adminQuotes: string;
  adminSettings: string;
}

export function buildStorePaths(basePath = '/demo'): StorePaths {
  const cleanBase = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
  return {
    base: cleanBase,
    home: cleanBase,
    products: `${cleanBase}/productos`,
    category: (slug: string) => `${cleanBase}/categoria/${slug}`,
    product: (slug: string) => `${cleanBase}/producto/${slug}`,
    offers: `${cleanBase}/ofertas`,
    brands: `${cleanBase}/marcas`,
    brand: (slug: string) => `${cleanBase}/marcas/${slug}`,
    quote: `${cleanBase}/presupuesto`,
    location: `${cleanBase}/ubicacion`,
    admin: `${cleanBase}/admin`,
    adminProducts: `${cleanBase}/admin/productos`,
    adminCategories: `${cleanBase}/admin/categorias`,
    adminBrands: `${cleanBase}/admin/marcas`,
    adminOffers: `${cleanBase}/admin/ofertas`,
    adminQuotes: `${cleanBase}/admin/consultas`,
    adminSettings: `${cleanBase}/admin/configuracion`,
  };
}
