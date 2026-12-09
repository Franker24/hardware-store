import { useMemo, useState, type ReactNode } from 'react';
import type { Category, Product, QuoteRequest, QuoteStatus } from '../../domain/types';
import { cn } from '../../utils/cn';
import { formatDateShort } from '../../utils/format';

interface StatCardProps {
  label: string;
  value: string | number;
  detail?: string;
  accent?: boolean;
  icon?: ReactNode;
}

export function StatCard({ label, value, detail, accent = false, icon }: StatCardProps) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-muted">{label}</span>
        {icon && (
          <span
            className={cn(
              'w-8 h-8 rounded-md flex items-center justify-center border',
              accent
                ? 'bg-accent-soft border-accent/40 text-accent-ink'
                : 'bg-paper border-line text-ink'
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <div>
        <p
          className={cn(
            'font-display text-2xl sm:text-3xl font-bold tabular-nums tracking-tight',
            accent ? 'text-accent-ink' : 'text-ink'
          )}
        >
          {value}
        </p>
        {detail && <p className="text-xs text-muted mt-1">{detail}</p>}
      </div>
    </div>
  );
}

interface WeeklyQuotesLineChartProps {
  requests: QuoteRequest[];
}

export function WeeklyQuotesLineChart({ requests }: WeeklyQuotesLineChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = useMemo(() => {
    const days: { key: string; label: string; count: number }[] = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        key,
        label: formatDateShort(d.toISOString()),
        count: 0,
      });
    }

    const indexMap = new Map(days.map((d, idx) => [d.key, idx]));
    requests.forEach((req) => {
      const dayKey = req.createdAt.slice(0, 10);
      const idx = indexMap.get(dayKey);
      if (idx !== undefined) {
        days[idx].count += 1;
      }
    });

    return days;
  }, [requests]);

  const maxCount = Math.max(3, ...series.map((s) => s.count));
  const width = 460;
  const height = 170;
  const padL = 28;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const points = series.map((item, idx) => {
    const x = padL + (idx / Math.max(1, series.length - 1)) * plotW;
    const y = padT + plotH - (item.count / maxCount) * plotH;
    return { ...item, x, y };
  });

  const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPoints = `${padL},${padT + plotH} ${polylinePoints} ${padL + plotW},${padT + plotH}`;
  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-base font-bold text-ink">
            Consultas de presupuesto (últimos 14 días)
          </h3>
          <p className="text-xs text-muted mt-0.5">
            Evolución diaria según consultas registradas en la tienda
          </p>
        </div>
        <span className="font-mono text-xs text-muted tabular-nums">
          {activePoint ? `${activePoint.label}: ${activePoint.count}` : `${requests.length} totales`}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Gráfico de evolución diaria de consultas de presupuesto en los últimos 14 días"
        className="w-full h-44 overflow-visible"
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padT + plotH - ratio * plotH;
          const val = Math.round(ratio * maxCount);
          return (
            <g key={ratio}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#E2E3E7"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#5F636B] font-mono text-[10px]"
              >
                {val}
              </text>
            </g>
          );
        })}

        <polygon points={areaPoints} fill="#FFF4B8" fillOpacity="0.65" />
        <polyline
          fill="none"
          stroke="#111214"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polylinePoints}
        />

        {points.map((p, idx) => {
          const showTick = idx === 0 || idx === 6 || idx === 13;
          const isHovered = hoverIdx === idx;
          return (
            <g key={p.key}>
              {showTick && (
                <text
                  x={p.x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-[#5F636B] font-mono text-[10px]"
                >
                  {p.label}
                </text>
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 5 : 3}
                fill={isHovered || p.count > 0 ? '#F5C400' : '#FFFFFF'}
                stroke="#111214"
                strokeWidth="1.5"
              />
              <circle
                cx={p.x}
                cy={p.y}
                r="14"
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            </g>
          );
        })}
      </svg>

      <table className="sr-only">
        <caption>Consultas por día en los últimos 14 días</caption>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Consultas</th>
          </tr>
        </thead>
        <tbody>
          {series.map((row) => (
            <tr key={row.key}>
              <td>{row.label}</td>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ProductsByCategoryBarChartProps {
  categories: Category[];
  products: Product[];
}

export function ProductsByCategoryBarChart({
  categories,
  products,
}: ProductsByCategoryBarChartProps) {
  const rows = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => {
      counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    });
    return categories
      .map((cat) => ({
        id: cat.id,
        name: cat.name,
        count: counts.get(cat.id) ?? 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [categories, products]);

  const maxCount = Math.max(1, ...rows.map((r) => r.count));

  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-base font-bold text-ink">
            Productos por categoría
          </h3>
          <p className="text-xs text-muted mt-0.5">
            Distribución actual de artículos cargados (top 7)
          </p>
        </div>
        <span className="font-mono text-xs text-muted tabular-nums">{products.length} ítems</span>
      </div>

      <div className="space-y-3" aria-hidden="true">
        {rows.map((row, idx) => {
          const pct = Math.round((row.count / maxCount) * 100);
          return (
            <div key={row.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="text-ink truncate font-medium">{row.name}</span>
                <span className="font-mono text-muted tabular-nums shrink-0">{row.count}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-paper-deep overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all duration-300', idx === 0 ? 'bg-accent' : 'bg-ink')}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <table className="sr-only">
        <caption>Productos por categoría</caption>
        <thead>
          <tr>
            <th>Categoría</th>
            <th>Cantidad</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const STATUS_META: Record<QuoteStatus, { label: string; color: string }> = {
  new: { label: 'Nuevas', color: '#F5C400' },
  contacted: { label: 'En contacto', color: '#5F636B' },
  quoted: { label: 'Presupuestadas', color: '#111214' },
  closed: { label: 'Cerradas', color: '#16A34A' },
  discarded: { label: 'Descartadas', color: '#CBD0D6' },
};

export function QuoteStatusDonutChart({ requests }: { requests: QuoteRequest[] }) {
  const breakdown = useMemo(() => {
    const order: QuoteStatus[] = ['new', 'contacted', 'quoted', 'closed', 'discarded'];
    const total = requests.length;
    let offset = 0;
    const radius = 44;
    const circumference = 2 * Math.PI * radius;

    return order.map((status) => {
      const count = requests.filter((q) => q.status === status).length;
      const pct = total > 0 ? count / total : 0;
      const dash = pct * circumference;
      const item = {
        status,
        label: STATUS_META[status].label,
        color: STATUS_META[status].color,
        count,
        pct: Math.round(pct * 100),
        dash,
        offset,
        circumference,
      };
      offset += dash;
      return item;
    });
  }, [requests]);

  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <h3 className="font-display text-base font-bold text-ink">Estado de consultas</h3>
      <p className="text-xs text-muted mt-0.5 mb-4">
        Seguimiento comercial del embudo de presupuestos
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-32 h-32 shrink-0">
          <svg
            viewBox="0 0 120 120"
            role="img"
            aria-label="Distribución de consultas por estado"
            className="w-full h-full -rotate-90"
          >
            <circle cx="60" cy="60" r="44" fill="none" stroke="#ECEEEF" strokeWidth="14" />
            {breakdown.map((seg) =>
              seg.count > 0 ? (
                <circle
                  key={seg.status}
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="14"
                  strokeDasharray={`${seg.dash} ${seg.circumference - seg.dash}`}
                  strokeDashoffset={-seg.offset}
                />
              ) : null
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="font-display text-xl font-bold text-ink tabular-nums">
              {requests.length}
            </span>
            <span className="text-[10px] font-mono uppercase text-muted">totales</span>
          </div>
        </div>

        <ul className="flex-1 w-full space-y-2 text-xs">
          {breakdown.map((seg) => (
            <li key={seg.status} className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-ink">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                  aria-hidden="true"
                />
                <span>{seg.label}</span>
              </span>
              <span className="font-mono text-muted tabular-nums">
                {seg.count} ({seg.pct}%)
              </span>
            </li>
          ))}
        </ul>
      </div>

      <table className="sr-only">
        <caption>Estado de consultas de presupuesto</caption>
        <thead>
          <tr>
            <th>Estado</th>
            <th>Cantidad</th>
            <th>Porcentaje</th>
          </tr>
        </thead>
        <tbody>
          {breakdown.map((seg) => (
            <tr key={seg.status}>
              <td>{seg.label}</td>
              <td>{seg.count}</td>
              <td>{seg.pct}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
