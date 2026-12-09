import { LuArrowRight, LuMessageSquareQuote, LuPackage, LuPercent, LuPlus, LuTriangleAlert } from 'react-icons/lu';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProductImage } from '../../components/ui/ProductImage';
import { LowStockBadge, QuoteStatusBadge } from '../../components/ui/StatusPill';
import { isLowStock, isPromotionActive } from '../../domain/pricing';
import {
  ProductsByCategoryBarChart,
  QuoteStatusDonutChart,
  StatCard,
  WeeklyQuotesLineChart,
} from '../../features/admin/AdminCharts';
import { useStorePaths } from '../../hooks/useStorePaths';
import { useCatalogStore } from '../../stores/catalogStore';
import { useQuoteRequestsStore } from '../../stores/quoteRequestsStore';
import { formatDateTime } from '../../utils/format';

export default function OverviewPage() {
  const paths = useStorePaths();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);
  const promotions = useCatalogStore((s) => s.promotions);
  const activities = useCatalogStore((s) => s.activities);
  const requests = useQuoteRequestsStore((s) => s.requests);

  const metrics = useMemo(() => {
    const published = products.filter((p) => p.published).length;
    const withoutPrice = products.filter((p) => typeof p.regularPrice !== 'number').length;
    const lowStock = products.filter((p) => isLowStock(p));
    const activePromos = promotions.filter((p) => isPromotionActive(p)).length;
    const newQuotes = requests.filter((q) => q.status === 'new').length;
    return {
      totalProducts: products.length,
      published,
      withoutPrice,
      lowStock,
      activePromos,
      newQuotes,
    };
  }, [products, promotions, requests]);

  const recentQuotes = useMemo(() => requests.slice(0, 5), [requests]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-mono text-accent-ink mb-1">Tablero general</p>
          <h1 className="text-display-l text-ink">Resumen del comercio</h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to={paths.adminProducts}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-ink text-paper text-sm font-medium hover:bg-accent hover:text-ink transition-colors"
          >
            <LuPlus size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>Gestionar productos</span>
          </Link>
          <Link
            to={paths.adminQuotes}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-line bg-surface text-sm font-medium text-ink hover:border-ink transition-colors"
          >
            <span>Ver consultas</span>
            <LuArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Productos publicados"
          value={metrics.published}
          detail={`${metrics.totalProducts} totales · ${metrics.withoutPrice} «Consultar precio»`}
          icon={<LuPackage size={17} strokeWidth={1.5} />}
        />
        <StatCard
          label="Consultas nuevas"
          value={metrics.newQuotes}
          detail={`${requests.length} solicitudes registradas en total`}
          accent={metrics.newQuotes > 0}
          icon={<LuMessageSquareQuote size={17} strokeWidth={1.5} />}
        />
        <StatCard
          label="Ofertas vigentes"
          value={metrics.activePromos}
          detail={`${promotions.length} promociones configuradas`}
          icon={<LuPercent size={17} strokeWidth={1.5} />}
        />
        <StatCard
          label="Alertas stock bajo"
          value={metrics.lowStock.length}
          detail="Artículos debajo de su umbral mínimo"
          icon={<LuTriangleAlert size={17} strokeWidth={1.5} />}
        />
      </div>

      {/* Gráficos SVG */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <WeeklyQuotesLineChart requests={requests} />
        </div>
        <QuoteStatusDonutChart requests={requests} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ProductsByCategoryBarChart categories={categories} products={products} />

        {/* Últimas consultas */}
        <div className="rounded-lg border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-ink">Últimas consultas</h3>
              <p className="text-xs text-muted mt-0.5">Presupuestos recibidos desde la tienda</p>
            </div>
            <Link
              to={paths.adminQuotes}
              className="text-xs font-medium text-accent-ink hover:text-ink underline underline-offset-4"
            >
              Abrir bandeja →
            </Link>
          </div>

          {recentQuotes.length === 0 ? (
            <EmptyState
              title="Sin consultas todavía"
              description="Cuando un visitante envíe un presupuesto desde la tienda demo aparecerá aquí."
            />
          ) : (
            <ul className="divide-y divide-line">
              {recentQuotes.map((q) => (
                <li key={q.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{q.customerName}</p>
                    <p className="text-xs text-muted truncate">
                      {q.items.length} {q.items.length === 1 ? 'ítem' : 'ítems'} ·{' '}
                      <span className="font-mono">{formatDateTime(q.createdAt)}</span>
                    </p>
                  </div>
                  <QuoteStatusBadge status={q.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Stock bajo + Actividad reciente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-lg border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-display text-base font-bold text-ink">Reposición sugerida</h3>
            <Link
              to={paths.adminProducts}
              className="text-xs text-muted hover:text-ink underline underline-offset-4"
            >
              Ver productos
            </Link>
          </div>
          {metrics.lowStock.length === 0 ? (
            <p className="text-sm text-muted py-6 text-center">
              Todos los productos están por encima de su umbral mínimo.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {metrics.lowStock.slice(0, 6).map((p) => (
                <li key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded overflow-hidden border border-line shrink-0 bg-paper-deep">
                      <ProductImage src={p.images[0]?.src} alt={p.name} visualType={p.images[0]?.visualType} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{p.name}</p>
                      <p className="font-mono text-[11px] text-muted">{p.sku ?? p.model ?? 'Sin SKU'}</p>
                    </div>
                  </div>
                  <LowStockBadge stock={p.stock} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg border border-line bg-surface p-5">
          <h3 className="font-display text-base font-bold text-ink mb-4">Actividad reciente</h3>
          {activities.length === 0 ? (
            <p className="text-sm text-muted py-6 text-center">Sin movimientos registrados aún.</p>
          ) : (
            <ul className="divide-y divide-line max-h-72 overflow-y-auto pr-1">
              {activities.slice(0, 10).map((act) => (
                <li key={act.id} className="py-2.5 flex items-start justify-between gap-3 text-sm">
                  <span className="text-ink leading-snug">{act.summary}</span>
                  <span className="font-mono text-[11px] text-muted whitespace-nowrap shrink-0">
                    {formatDateTime(act.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
