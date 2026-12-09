import { Suspense, lazy, type ReactNode } from 'react';
import { Navigate, createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';

const DemoStoreLayout = lazy(() => import('../layouts/DemoStoreLayout'));
const StorefrontLayout = lazy(() => import('../layouts/StorefrontLayout'));
const HomePage = lazy(() => import('../pages/storefront/HomePage'));
const CatalogPage = lazy(() => import('../pages/storefront/CatalogPage'));
const CategoryPage = lazy(() => import('../pages/storefront/CategoryPage'));
const ProductPage = lazy(() => import('../pages/storefront/ProductPage'));
const OffersPage = lazy(() => import('../pages/storefront/OffersPage'));
const BrandsPage = lazy(() => import('../pages/storefront/BrandsPage'));
const BrandPage = lazy(() => import('../pages/storefront/BrandPage'));
const QuotePage = lazy(() => import('../pages/storefront/QuotePage'));
const LocationPage = lazy(() => import('../pages/storefront/LocationPage'));

const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
const OverviewPage = lazy(() => import('../pages/admin/OverviewPage'));
const ProductsAdminPage = lazy(() => import('../pages/admin/ProductsAdminPage'));
const CategoriesAdminPage = lazy(() => import('../pages/admin/CategoriesAdminPage'));
const BrandsAdminPage = lazy(() => import('../pages/admin/BrandsAdminPage'));
const OffersAdminPage = lazy(() => import('../pages/admin/OffersAdminPage'));
const QuotesAdminPage = lazy(() => import('../pages/admin/QuotesAdminPage'));
const SettingsAdminPage = lazy(() => import('../pages/admin/SettingsAdminPage'));

const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

function RouteSuspense({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-paper flex items-center justify-center p-6">
          <div className="flex items-center gap-3 text-sm font-mono text-muted">
            <span className="w-4 h-4 rounded-full border-2 border-ink border-t-transparent animate-spin" />
            <span>Cargando PUNTO FIRME...</span>
          </div>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <Navigate to="/demo" replace />,
      },
      {
        path: '/para-ferreterias',
        element: <Navigate to="/demo" replace />,
      },
      {
        path: '/demo',
        element: (
          <RouteSuspense>
            <DemoStoreLayout />
          </RouteSuspense>
        ),
        children: [
          {
            element: <StorefrontLayout />,
            children: [
              { index: true, element: <HomePage /> },
              { path: 'productos', element: <CatalogPage /> },
              { path: 'categoria/:slug', element: <CategoryPage /> },
              { path: 'producto/:slug', element: <ProductPage /> },
              { path: 'ofertas', element: <OffersPage /> },
              { path: 'marcas', element: <BrandsPage /> },
              { path: 'marcas/:slug', element: <BrandPage /> },
              { path: 'presupuesto', element: <QuotePage /> },
              { path: 'ubicacion', element: <LocationPage /> },
            ],
          },
          {
            path: 'admin',
            element: <AdminLayout />,
            children: [
              { index: true, element: <OverviewPage /> },
              { path: 'resumen', element: <OverviewPage /> },
              { path: 'productos', element: <ProductsAdminPage /> },
              { path: 'categorias', element: <CategoriesAdminPage /> },
              { path: 'marcas', element: <BrandsAdminPage /> },
              { path: 'ofertas', element: <OffersAdminPage /> },
              { path: 'consultas', element: <QuotesAdminPage /> },
              { path: 'configuracion', element: <SettingsAdminPage /> },
            ],
          },
        ],
      },
      {
        path: '*',
        element: (
          <RouteSuspense>
            <NotFoundPage />
          </RouteSuspense>
        ),
      },
    ],
  },
]);
