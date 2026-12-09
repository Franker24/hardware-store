import { LuSearch } from 'react-icons/lu';
import { useEffect, useMemo, useState } from 'react';
import { WhatsAppIcon } from '../../components/icons/WhatsAppIcon';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field } from '../../components/ui/Field';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { QuoteStatusBadge } from '../../components/ui/StatusPill';
import { useStoreContext } from '../../context/StoreContext';
import { normalizeText } from '../../domain/slug';
import type { QuoteRequest, QuoteStatus } from '../../domain/types';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useQuoteRequestsStore } from '../../stores/quoteRequestsStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { useToastStore } from '../../stores/toastStore';
import { cn } from '../../utils/cn';
import { formatARS, formatDateTime } from '../../utils/format';

const STATUS_TABS: { value: 'all' | QuoteStatus; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'new', label: 'Nuevas' },
  { value: 'contacted', label: 'En contacto' },
  { value: 'quoted', label: 'Presupuestadas' },
  { value: 'closed', label: 'Cerradas' },
  { value: 'discarded', label: 'Descartadas' },
];

const DELIVERY_LABELS = {
  pickup: 'Retiro en local',
  shipping: 'Envío a domicilio / obra',
  undecided: 'A convenir',
};

export default function QuotesAdminPage() {
  const { storeId } = useStoreContext();
  const requests = useQuoteRequestsStore((s) => s.requests);
  const updateStatus = useQuoteRequestsStore((s) => s.updateStatus);
  const displayName = useSettingsStore((s) => s.settings?.displayName ?? 'Ferretería PUNTO FIRME');
  const pushToast = useToastStore((s) => s.push);

  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return requests.filter((req) => {
      if (statusFilter !== 'all' && req.status !== statusFilter) return false;
      if (q) {
        const itemsText = req.items.map((i) => `${i.productName} ${i.sku ?? ''}`).join(' ');
        const hay = normalizeText(`${req.customerName} ${req.customerContact} ${itemsText}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [requests, statusFilter, query]);

  const selected: QuoteRequest | null = useMemo(() => {
    if (selectedId) {
      const found = filtered.find((r) => r.id === selectedId);
      if (found) return found;
    }
    return filtered[0] ?? null;
  }, [filtered, selectedId]);

  const [draftStatus, setDraftStatus] = useState<QuoteStatus>('new');
  const [draftNote, setDraftNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selected) {
      setDraftStatus(selected.status);
      setDraftNote(selected.internalNote ?? '');
    }
  }, [selected]);

  const handleSaveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateStatus(storeId, selected.id, draftStatus, draftNote.trim());
      pushToast({
        title: 'Consulta actualizada',
        description: `${selected.customerName} marcada como «${STATUS_TABS.find((t) => t.value === draftStatus)?.label}»`,
        variant: 'success',
      });
    } finally {
      setSaving(false);
    }
  };

  const whatsappReplyUrl = useMemo(() => {
    if (!selected) return '#';
    const itemLines = selected.items
      .map((i) => `- ${i.quantity}x ${i.productName}${i.sku ? ` (${i.sku})` : ''}`)
      .join('\n');
    const msg = `Hola ${selected.customerName}, te escribimos desde ${displayName} por tu pedido de presupuesto:\n${itemLines}\n\n¿Querés que te pasemos la cotización final?`;
    return buildWhatsAppUrl(selected.customerContact, msg);
  }, [selected, displayName]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-label-mono text-accent-ink mb-1">Seguimiento comercial</p>
        <h1 className="text-display-l text-ink">Consultas y presupuestos</h1>
        <p className="text-sm text-muted mt-1">
          Recibí las solicitudes enviadas desde la tienda, registrá el estado y respondé por WhatsApp.
        </p>
      </div>

      {/* Filtros */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.value === 'all'
                ? requests.length
                : requests.filter((r) => r.status === tab.value).length;
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  'px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
                  active
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-surface text-ink border-line hover:border-ink'
                )}
              >
                {tab.label} <span className="font-mono opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <LuSearch
            size={15}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cliente, contacto o producto..."
            aria-label="Buscar consultas"
            className="pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No hay consultas con este filtro"
          description="Cuando un cliente envíe su lista desde /demo/presupuesto aparecerá aquí al instante."
          actionLabel="Ver todas"
          onAction={() => {
            setStatusFilter('all');
            setQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 items-start">
          {/* Lista master */}
          <div className="border border-line rounded-lg bg-surface divide-y divide-line max-h-[70dvh] overflow-y-auto">
            {filtered.map((q) => {
              const isSelected = selected?.id === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedId(q.id)}
                  className={cn(
                    'w-full text-left p-4 transition-colors cursor-pointer space-y-1.5',
                    isSelected ? 'bg-paper border-l-2 border-l-accent' : 'hover:bg-paper/50'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-sm text-ink truncate">{q.customerName}</p>
                    <QuoteStatusBadge status={q.status} />
                  </div>
                  <p className="text-xs text-muted truncate">{q.customerContact}</p>
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted">
                    <span>
                      {q.items.length} {q.items.length === 1 ? 'ítem' : 'ítems'}
                    </span>
                    <span>{formatDateTime(q.createdAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Panel detalle */}
          {selected && (
            <div className="border border-line rounded-lg bg-surface p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-line">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-xl font-bold text-ink">
                      {selected.customerName}
                    </h2>
                    <QuoteStatusBadge status={selected.status} />
                  </div>
                  <p className="text-sm text-muted mt-1">{selected.customerContact}</p>
                  <p className="font-mono text-xs text-muted mt-1">
                    Recibida el {formatDateTime(selected.createdAt)} ·{' '}
                    {DELIVERY_LABELS[selected.deliveryPreference ?? 'undecided']}
                  </p>
                </div>

                <a
                  href={whatsappReplyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-whatsapp text-surface text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  <WhatsAppIcon size={15} />
                  <span>Responder por WhatsApp</span>
                </a>
              </div>

              {selected.message && (
                <div className="rounded-lg border border-line bg-paper p-3.5 text-sm text-ink">
                  <p className="text-label-mono text-muted mb-1">Mensaje del cliente</p>
                  <p>{selected.message}</p>
                </div>
              )}

              {/* Ítems solicitados */}
              <div>
                <h3 className="font-display text-sm font-bold text-ink mb-3">
                  Productos solicitados ({selected.items.length})
                </h3>
                <div className="border border-line rounded-lg divide-y divide-line">
                  {selected.items.map((item) => (
                    <div
                      key={item.productId}
                      className="px-4 py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink">
                          <span className="font-mono text-accent-ink mr-2">{item.quantity}x</span>
                          {item.productName}
                        </p>
                        {(item.sku || item.model) && (
                          <p className="font-mono text-[11px] text-muted mt-0.5">
                            {[item.sku, item.model].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </div>
                      <span className="font-mono text-xs text-muted shrink-0">
                        {item.unitPriceRef
                          ? `Ref. ${formatARS(item.unitPriceRef)}`
                          : 'Consultar precio'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gestión interna */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-line">
                <Field label="Estado de la consulta" htmlFor="quote-status-select">
                  <Select
                    id="quote-status-select"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as QuoteStatus)}
                  >
                    <option value="new">Nueva</option>
                    <option value="contacted">En contacto</option>
                    <option value="quoted">Presupuestada</option>
                    <option value="closed">Cerrada</option>
                    <option value="discarded">Descartada</option>
                  </Select>
                </Field>

                <div className="flex items-end">
                  <Button
                    variant="primary-ink"
                    size="md"
                    onClick={handleSaveUpdate}
                    loading={saving}
                    className="w-full sm:w-auto"
                  >
                    Guardar estado y nota
                  </Button>
                </div>

                <Field
                  label="Nota interna del equipo"
                  htmlFor="quote-internal-note"
                  className="sm:col-span-2"
                >
                  <Textarea
                    id="quote-internal-note"
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    placeholder="Ej: Se envió cotización con 10% por transferencia..."
                  />
                </Field>
              </div>

              {selected.statusHistory && selected.statusHistory.length > 0 && (
                <div className="pt-4 border-t border-line">
                  <p className="text-label-mono text-muted mb-2">Historial de estados</p>
                  <ul className="space-y-1.5 text-xs text-muted">
                    {selected.statusHistory.map((h, i) => (
                      <li key={i} className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-ink">{formatDateTime(h.changedAt)}</span>
                        <span>→</span>
                        <span className="font-medium text-ink">
                          {STATUS_TABS.find((t) => t.value === h.status)?.label ?? h.status}
                        </span>
                        {h.note && <span className="italic">({h.note})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
