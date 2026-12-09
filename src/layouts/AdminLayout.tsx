import {
  LuAward,
  LuExternalLink,
  LuFolderTree,
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuMessageSquareQuote,
  LuPackage,
  LuPercent,
  LuRotateCcw,
  LuSettings,
  LuShieldAlert,
} from 'react-icons/lu';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { SkipLink } from '../components/layout/SkipLink';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Drawer } from '../components/ui/Drawer';
import { BRAND_CONFIG } from '../config/brand.config';
import { useStoreContext } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStorePaths } from '../hooks/useStorePaths';
import { useAdminSessionStore } from '../stores/adminSessionStore';
import { useCatalogStore } from '../stores/catalogStore';
import { useQuoteRequestsStore } from '../stores/quoteRequestsStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useToastStore } from '../stores/toastStore';
import { cn } from '../utils/cn';

export default function AdminLayout() {
  const { storeId } = useStoreContext();
  const paths = useStorePaths();
  const demoEntered = useAdminSessionStore((s) => s.demoEntered);
  const enterDemo = useAdminSessionStore((s) => s.enterDemo);
  const exitDemo = useAdminSessionStore((s) => s.exitDemo);

  const productsCount = useCatalogStore((s) => s.products.length);
  const newQuotesCount = useQuoteRequestsStore(
    (s) => s.requests.filter((q) => q.status === 'new').length
  );
  const displayName = useSettingsStore((s) => s.settings?.displayName ?? BRAND_CONFIG.demoStoreName);
  const resetDemoCatalog = useCatalogStore((s) => s.resetDemo);
  const pushToast = useToastStore((s) => s.push);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  useDocumentTitle({
    title: `Panel administrativo (demo) — ${displayName}`,
    description: 'Panel administrativo demostrativo de PUNTO FIRME.',
    noindex: true,
  });

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetDemoCatalog(storeId);
      await Promise.all([
        useSettingsStore.getState().hydrate(storeId, true),
        useQuoteRequestsStore.getState().hydrate(storeId, true),
      ]);
      setConfirmResetOpen(false);
      pushToast({
        title: 'Datos de demostración restaurados',
        description: 'Se restablecieron productos, categorías, marcas, ofertas, consultas y configuración.',
        variant: 'success',
      });
    } catch {
      pushToast({
        title: 'No se pudo restaurar la demostración',
        variant: 'danger',
      });
    } finally {
      setResetting(false);
    }
  };

  if (!demoEntered) {
    return (
      <div className="min-h-dvh bg-paper text-ink flex flex-col justify-between px-5 py-10">
        <SkipLink />
        <div className="mx-auto max-w-xl w-full my-auto">
          <div className="rounded-xl border border-line bg-surface p-7 sm:p-10 space-y-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-line">
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                {BRAND_CONFIG.serviceName}
                <span className="text-accent">.</span>
              </span>
              <span className="text-label-mono text-accent-ink">Panel demo</span>
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-md bg-accent-soft px-3 py-1.5 text-xs font-medium text-ink">
                <LuShieldAlert size={15} strokeWidth={1.5} className="text-accent-ink" aria-hidden="true" />
                <span>Modo de demostración. No es una autenticación real.</span>
              </div>

              <h1 className="text-display-l text-ink">
                Panel administrativo de la ferretería
              </h1>

              <p className="text-sm text-muted leading-relaxed">
                Desde este tablero el comercio gestiona sus productos, precios de referencia,
                categorías, marcas, ofertas con vigencia, consultas de presupuesto y datos del local.
                Cualquier edición impacta en vivo en la tienda demostrativa dentro de tu navegador.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button variant="primary-ink" size="lg" onClick={enterDemo} className="w-full sm:w-auto">
                Entrar como administrador de demostración
              </Button>
              <Link
                to={paths.home}
                className="inline-flex items-center justify-center h-[52px] px-5 rounded-lg border border-line text-sm font-medium text-ink hover:border-ink transition-colors"
              >
                Volver a la tienda
              </Link>
            </div>

            <div className="pt-4 border-t border-line flex items-center justify-between text-xs text-muted">
              <span>Datos ficticios locales (localStorage)</span>
              <Link to={paths.home} className="underline underline-offset-4 hover:text-ink">
                Ir a la tienda →
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { to: paths.admin, label: 'Resumen', icon: LuLayoutDashboard, end: true },
    { to: paths.adminProducts, label: 'Productos', icon: LuPackage, badge: productsCount },
    { to: paths.adminCategories, label: 'Categorías', icon: LuFolderTree },
    { to: paths.adminBrands, label: 'Marcas', icon: LuAward },
    { to: paths.adminOffers, label: 'Ofertas', icon: LuPercent },
    {
      to: paths.adminQuotes,
      label: 'Consultas',
      icon: LuMessageSquareQuote,
      badge: newQuotesCount > 0 ? newQuotesCount : undefined,
      accentBadge: newQuotesCount > 0,
    },
    { to: paths.adminSettings, label: 'Configuración', icon: LuSettings },
  ];

  const renderSidebarNav = (onSelect?: () => void) => (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-6">
        <div className="px-2">
          <Link to={paths.admin} onClick={onSelect} className="block">
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              {BRAND_CONFIG.serviceName}
              <span className="text-accent">.</span>
            </span>
            <p className="text-xs text-muted truncate mt-0.5">{displayName}</p>
          </Link>
        </div>

        <nav aria-label="Navegación del panel" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onSelect}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors',
                    isActive
                      ? 'bg-ink text-paper font-medium'
                      : 'text-ink hover:bg-paper-deep'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <Icon size={17} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={cn(
                          'px-1.5 py-0.5 rounded font-mono text-[11px] tabular-nums',
                          item.accentBadge
                            ? 'bg-accent text-ink font-bold'
                            : isActive
                              ? 'bg-paper/15 text-paper'
                              : 'bg-paper-deep text-muted'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-line space-y-1.5 text-sm">
        <Link
          to={paths.home}
          className="flex items-center justify-between px-3 py-2 rounded-lg text-ink hover:bg-paper-deep transition-colors"
        >
          <span>Ver tienda en vivo</span>
          <LuExternalLink size={15} strokeWidth={1.5} aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={exitDemo}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-muted hover:text-danger hover:bg-paper-deep transition-colors cursor-pointer text-left"
        >
          <LuLogOut size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>Salir del modo demo</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-paper text-ink flex flex-col">
      <SkipLink />

      {/* Aviso permanente del modo demostración */}
      <div className="bg-ink text-paper border-b border-paper/15 px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2">
        <span>Modo demostración · los datos se guardan solo en este navegador.</span>
        <Link to={paths.home} className="underline underline-offset-4 hover:text-accent">
          Abrir tienda demo →
        </Link>
      </div>

      <div className="flex-1 flex min-w-0">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:flex w-64 shrink-0 border-r border-line bg-surface p-4 flex-col">
          {renderSidebarNav()}
        </aside>

        {/* Área principal */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-line bg-surface px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Abrir menú del panel"
                className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-line text-ink cursor-pointer"
              >
                <LuMenu size={18} strokeWidth={1.5} />
              </button>
              <span className="text-xs font-mono text-muted truncate">
                Administración · {displayName}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<LuRotateCcw size={14} strokeWidth={1.5} />}
                onClick={() => setConfirmResetOpen(true)}
              >
                <span className="hidden sm:inline">Restaurar datos de demostración</span>
                <span className="sm:hidden">Restaurar</span>
              </Button>
            </div>
          </header>

          <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>

      <Drawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title="Panel administrativo"
        side="left"
        sizeClass="w-full max-w-xs"
      >
        {renderSidebarNav(() => setMobileNavOpen(false))}
      </Drawer>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleConfirmReset}
        loading={resetting}
        title="¿Restaurar datos de demostración?"
        message="Esta acción borra las modificaciones guardadas en este navegador (productos, categorías, marcas, ofertas, consultas y ajustes) y restablece el catálogo inicial de ejemplo."
        confirmLabel="Restaurar demostración"
        variant="danger"
      />
    </div>
  );
}
