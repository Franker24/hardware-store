import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FaBars, FaClipboardList, FaWhatsapp } from 'react-icons/fa6';
import { LuChevronDown, LuMapPin, LuMenu, LuSearch, LuX } from 'react-icons/lu';
import { Link, NavLink } from 'react-router-dom';
import { CategoryIcon } from '../../components/icons/CategoryIcon';
import { DemoStrip } from '../../components/layout/DemoStrip';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Drawer } from '../../components/ui/Drawer';
import { useHideOnScroll } from '../../hooks/useHideOnScroll';
import { useQuote } from '../../hooks/useQuote';
import { useStorePaths } from '../../hooks/useStorePaths';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { cn } from '../../utils/cn';
import { QuoteBadge } from '../quote/QuoteBadge';
import { SearchBar } from '../search/SearchBar';

export function StorefrontHeader() {
  const paths = useStorePaths();
  const categories = useCatalogStore((s) => s.categories);
  const settings = useSettingsStore((s) => s.settings);
  const { totalUnits: quoteItemCount } = useQuote();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [floatingSidebarDismissed, setFloatingSidebarDismissed] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);

  const { hidden, scrolled, pastHero, headerFocusProps } = useHideOnScroll({
    disabled: megaOpen || mobileMenuOpen || mobileSearchOpen,
    threshold: 90,
    floatingThreshold: 340,
  });

  useEffect(() => {
    if (!pastHero && floatingSidebarDismissed) {
      setFloatingSidebarDismissed(false);
    }
  }, [pastHero, floatingSidebarDismissed]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp,
    `Hola ${settings?.displayName ?? 'Ferretería PUNTO FIRME'}, quiero consultar por herramientas y precios.`
  );

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!megaRef.current?.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const subNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors',
      isActive
        ? 'text-accent border-accent'
        : 'text-paper/85 border-transparent hover:text-accent'
    );

  return (
    <>
      <header
        {...headerFocusProps}
        className={cn(
          'sticky top-0 z-50 transition-transform duration-300 ease-out will-change-transform',
          hidden && '-translate-y-full'
        )}
      >
        <DemoStrip />

        {/* Fila principal blanca con logo oficial, buscador amplio y acciones */}
        <div
          className={cn(
            'border-b border-[#E2E2E2] transition-colors',
            scrolled ? 'bg-[#FFFFFF]/96 backdrop-blur-md shadow-sm' : 'bg-[#FFFFFF]'
          )}
        >
          <div className="mx-auto max-w-[1400px] px-3 sm:px-6 lg:px-10 h-16 sm:h-[74px] flex items-center justify-between gap-2 sm:gap-6">
            {/* Izquierda: Menú lateral + Logotipo PUNTO FIRME */}
            <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú lateral de categorías"
                className="h-10 w-10 sm:h-11 sm:w-11 inline-flex items-center justify-center rounded-lg border border-[#E2E2E2] bg-[#F3F3F3] text-[#111111] hover:bg-[#FFC900] hover:border-[#111111] transition-colors cursor-pointer shrink-0"
              >
                <LuMenu size={18} strokeWidth={2} />
              </button>

              <Link
                to={paths.home}
                aria-label="Ir al inicio de Ferretería PUNTO FIRME"
                className="inline-flex items-center py-1 rounded-md focus-visible:outline-2 focus-visible:outline-[#111111] shrink-0"
              >
                <BrandLogo variant="header" />
              </Link>
            </div>

            {/* Centro: Buscador protagonista en desktop */}
            <div className="hidden md:block flex-1 max-w-xl">
              <SearchBar size="lg" placeholder="Buscá taladros, amoladoras, fijaciones, SKU o marca..." />
            </div>

            {/* Derecha: WhatsApp directo + Búsqueda móvil + Presupuesto */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setMobileSearchOpen(true)}
                aria-label="Buscar productos"
                className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#E2E2E2] bg-[#F3F3F3] text-[#111111] hover:border-[#111111] cursor-pointer"
              >
                <LuSearch size={18} strokeWidth={1.8} />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Consultar por WhatsApp"
                className="inline-flex items-center justify-center gap-2 h-10 px-2.5 sm:px-3.5 rounded-full bg-whatsapp text-surface text-xs font-semibold hover:brightness-110 transition-all shadow-xs whitespace-nowrap"
              >
                <FaWhatsapp size={17} aria-hidden="true" />
                <span className="hidden xl:inline">WhatsApp</span>
              </a>

              <QuoteBadge />
            </div>
          </div>
        </div>

        {/* Sub-barra negra estructural con botón amarillo de Categorías desplegable */}
        <div
          className={cn(
            'hidden lg:block bg-ink text-paper border-b-2 border-accent transition-all duration-200',
            scrolled && 'shadow-md'
          )}
        >
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10 h-11 flex items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              {/* Desplegable de Categorías */}
              <div ref={megaRef} className="relative">
                <button
                  type="button"
                  aria-expanded={megaOpen}
                  onClick={() => setMegaOpen((v) => !v)}
                  className={cn(
                    'inline-flex items-center gap-2 h-8 px-3.5 rounded-md bg-accent text-ink text-xs font-bold uppercase tracking-wide hover:bg-surface transition-colors cursor-pointer whitespace-nowrap'
                  )}
                >
                  <FaBars size={12} aria-hidden="true" />
                  <span>Categorías</span>
                  <LuChevronDown
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                    className={cn('transition-transform duration-200', megaOpen && 'rotate-180')}
                  />
                </button>

                <AnimatePresence>
                  {megaOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full mt-2 w-[720px] rounded-xl border border-line bg-surface text-ink p-6 shadow-2xl z-50"
                    >
                      <div className="flex items-center justify-between pb-3 mb-4 border-b border-line">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-accent" aria-hidden="true" />
                          <span className="text-label-mono text-ink">12 Rubros disponibles</span>
                        </div>
                        <Link
                          to={paths.products}
                          onClick={() => setMegaOpen(false)}
                          className="text-xs font-semibold text-ink hover:text-accent-ink underline underline-offset-4"
                        >
                          Ver todo el catálogo →
                        </Link>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        {activeCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={paths.category(cat.slug)}
                            onClick={() => setMegaOpen(false)}
                            className="group flex items-center gap-3 p-2 rounded-lg hover:bg-paper transition-colors"
                          >
                            <span className="w-8 h-8 rounded-full bg-accent text-ink flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                              <CategoryIcon iconKey={cat.iconKey} size={15} />
                            </span>
                            <span className="text-sm font-medium text-ink group-hover:text-accent-ink truncate">
                              {cat.name}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Navegación principal */}
              <nav aria-label="Navegación de la tienda" className="flex items-center gap-5">
                <NavLink to={paths.home} end className={subNavLinkClass}>
                  Inicio
                </NavLink>
                <NavLink to={paths.products} className={subNavLinkClass}>
                  Catálogo
                </NavLink>
                <NavLink to={paths.offers} className={subNavLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <span>Ofertas</span>
                    <span className="px-1.5 py-0.5 rounded bg-accent text-ink font-mono text-[10px] font-bold leading-none">
                      %
                    </span>
                  </span>
                </NavLink>
                {(settings?.showBrands ?? true) && (
                  <NavLink to={paths.brands} className={subNavLinkClass}>
                    Marcas
                  </NavLink>
                )}
                <NavLink to={paths.quote} className={subNavLinkClass}>
                  Presupuesto
                </NavLink>
                <NavLink to={paths.location} className={subNavLinkClass}>
                  Dónde estamos
                </NavLink>
              </nav>
            </div>

            {/* Info rápida derecha */}
            <div className="flex items-center gap-4 text-xs text-paper/75">
              <Link
                to={paths.location}
                className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
              >
                <LuMapPin size={13} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
                <span>{settings?.city ?? 'Mostrador comercial'}</span>
              </Link>
              <span className="text-paper/30" aria-hidden="true">|</span>
              <span className="font-mono text-[11px] text-paper/80">
                {settings?.phone ?? '(011) 4000-0000'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar flotante que aparece al scrollear debajo del Hero y desaparece al volver arriba, con botón X */}
      <AnimatePresence>
        {pastHero && !floatingSidebarDismissed && !mobileMenuOpen && (
          <motion.aside
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Acceso rápido de navegación"
            className="hidden sm:flex fixed left-4 bottom-5 z-40 items-center gap-1 rounded-xl border border-white/15 bg-[#111111] text-[#FFFFFF] p-1.5 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center gap-2 h-10 px-3.5 rounded-lg bg-[#FFC900] text-[#111111] text-xs font-black hover:bg-[#FFFFFF] transition-colors cursor-pointer"
            >
              <FaBars size={13} aria-hidden="true" />
              <span>Categorías</span>
            </button>

            <Link
              to={paths.quote}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg bg-white/10 text-xs font-medium text-[#FFFFFF] hover:bg-white/20 transition-colors"
            >
              <FaClipboardList size={13} className="text-[#FFC900]" aria-hidden="true" />
              <span>Presupuesto</span>
              {quoteItemCount > 0 && (
                <span className="font-mono font-bold text-[#FFC900] tabular-nums">
                  ({quoteItemCount})
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setFloatingSidebarDismissed(true)}
              aria-label="Ocultar barra rápida lateral"
              className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <LuX size={16} strokeWidth={1.75} />
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Sidebar deslizable de categorías y navegación con botón X */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Menú y Categorías"
        subtitle={settings?.displayName ?? 'Ferretería PUNTO FIRME'}
        side="left"
        sizeClass="w-full max-w-sm"
      >
        <div className="space-y-6">
          <div className="pb-4 border-b border-[#E2E2E2]">
            <BrandLogo variant="drawer" />
          </div>
          <nav aria-label="Menú lateral de la tienda" className="flex flex-col gap-1">
            {[
              { to: paths.home, label: 'Inicio' },
              { to: paths.products, label: 'Catálogo completo' },
              { to: paths.offers, label: 'Ofertas vigentes' },
              ...(settings?.showBrands ?? true
                ? [{ to: paths.brands, label: 'Marcas de referencia' }]
                : []),
              { to: paths.quote, label: 'Mi presupuesto' },
              { to: paths.location, label: 'Dónde estamos' },
              { to: paths.admin, label: 'Panel administrativo (demo)' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-ink hover:bg-accent/25 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-4 border-t border-line">
            <p className="text-label-mono text-accent-ink mb-3">12 Categorías</p>
            <div className="grid grid-cols-1 gap-1.5">
              {activeCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={paths.category(cat.slug)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm text-ink hover:bg-paper-deep transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-accent text-ink flex items-center justify-center shrink-0">
                    <CategoryIcon iconKey={cat.iconKey} size={14} />
                  </span>
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Drawer>

      {/* Overlay buscador móvil */}
      {mobileSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buscador de productos"
          className="fixed inset-0 z-[100] bg-surface p-4 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-base text-ink">Buscar en el catálogo</span>
            <button
              type="button"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Cerrar buscador"
              className="h-11 w-11 inline-flex items-center justify-center rounded-lg border border-line bg-paper cursor-pointer"
            >
              <LuX size={20} strokeWidth={1.75} />
            </button>
          </div>
          <SearchBar
            size="lg"
            autoFocus
            onSubmitted={() => setMobileSearchOpen(false)}
          />
        </div>
      )}
    </>
  );
}
