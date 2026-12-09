import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { Field } from '../../components/ui/Field';
import { Input, Textarea } from '../../components/ui/Input';
import { storeSettingsSchema } from '../../domain/schemas';
import type { BusinessHour, StoreSettings } from '../../domain/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { useToastStore } from '../../stores/toastStore';

export default function SettingsAdminPage() {
  const settings = useSettingsStore((s) => s.settings);
  const saveSettings = useSettingsStore((s) => s.saveSettings);
  const pushToast = useToastStore((s) => s.push);

  const [form, setForm] = useState<StoreSettings | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm(structuredClone(settings));
    }
  }, [settings]);

  if (!form) return null;

  const updateHour = (idx: number, patch: Partial<BusinessHour>) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            hours: prev.hours.map((h, i) => (i === idx ? { ...h, ...patch } : h)),
          }
        : prev
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = storeSettingsSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrs[key]) nextErrs[key] = issue.message;
      });
      setErrors(nextErrs);
      pushToast({
        title: 'Revisá los campos señalados',
        variant: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      await saveSettings(parsed.data);
      pushToast({
        title: 'Configuración guardada',
        description: 'La tienda demostrativa ya refleja los cambios.',
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'No se pudo guardar',
        description: err instanceof Error ? err.message : 'Error al guardar.',
        variant: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-mono text-accent-ink mb-1">Comercio</p>
          <h1 className="text-display-l text-ink">Configuración de la tienda</h1>
          <p className="text-sm text-muted mt-1">
            Modificá nombre, horarios, descuentos por transferencia, cuotas y datos de contacto en tiempo real.
          </p>
        </div>

        <Button type="submit" variant="primary-ink" size="md" loading={saving}>
          Guardar cambios
        </Button>
      </div>

      {/* Identidad del local */}
      <section className="rounded-lg border border-line bg-surface p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-ink">Identidad comercial</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nombre visible del comercio" htmlFor="set-name" required error={errors.displayName}>
            <Input
              id="set-name"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            />
          </Field>
          <Field label="Eslogan / Subtítulo" htmlFor="set-tag" required error={errors.tagline}>
            <Input
              id="set-tag"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </Field>
        </div>
        <Checkbox
          id="set-show-brands"
          label="Mostrar sección y carril de Marcas en la tienda"
          checked={form.showBrands}
          onChange={(e) => setForm({ ...form, showBrands: e.target.checked })}
        />
      </section>

      {/* Contacto y ubicación */}
      <section className="rounded-lg border border-line bg-surface p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-ink">Contacto y ubicación</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field
            label="WhatsApp del local"
            htmlFor="set-wa"
            hint="Vacío en demo = selector de contactos wa.me"
          >
            <Input
              id="set-wa"
              value={form.whatsapp ?? ''}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="Ej: 5491100000000"
              className="font-mono text-xs"
            />
          </Field>
          <Field label="Teléfono visible" htmlFor="set-phone">
            <Input
              id="set-phone"
              value={form.phone ?? ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </Field>
          <Field label="Email" htmlFor="set-email" error={errors.email}>
            <Input
              id="set-email"
              type="email"
              value={form.email ?? ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Dirección" htmlFor="set-addr">
            <Input
              id="set-addr"
              value={form.address ?? ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </Field>
          <Field label="Ciudad / Barrio" htmlFor="set-city">
            <Input
              id="set-city"
              value={form.city ?? ''}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </Field>
          <Field label="Provincia" htmlFor="set-prov">
            <Input
              id="set-prov"
              value={form.province ?? ''}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
            />
          </Field>
        </div>

        <Field label="Referencias para llegar" htmlFor="set-dir">
          <Textarea
            id="set-dir"
            value={form.directionsNote ?? ''}
            onChange={(e) => setForm({ ...form, directionsNote: e.target.value })}
          />
        </Field>

        <Field
          label="URL de mapa embebido (opcional)"
          htmlFor="set-map"
          hint="Si queda vacía se muestra la tarjeta de dirección y referencias sin iframe externo."
        >
          <Input
            id="set-map"
            value={form.mapEmbedUrl ?? ''}
            onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
            placeholder="https://www.google.com/maps/embed?..."
            className="font-mono text-xs"
          />
        </Field>
      </section>

      {/* Pagos y modalidades */}
      <section className="rounded-lg border border-line bg-surface p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-ink">
          Condiciones comerciales y cálculo de precios
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <Field
            label="Descuento por transferencia (%)"
            htmlFor="set-transfer"
            hint="Se calcula automáticamente en cada producto."
          >
            <Input
              id="set-transfer"
              type="number"
              min="0"
              max="50"
              value={form.payment.transferDiscountPercent ?? 0}
              onChange={(e) =>
                setForm({
                  ...form,
                  payment: {
                    ...form.payment,
                    transferDiscountPercent: Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                  },
                })
              }
              className="font-mono"
            />
          </Field>
          <Field label="Cantidad de cuotas" htmlFor="set-installments">
            <Input
              id="set-installments"
              type="number"
              min="1"
              max="24"
              value={form.payment.installments?.count ?? 6}
              onChange={(e) =>
                setForm({
                  ...form,
                  payment: {
                    ...form.payment,
                    installments: {
                      count: Math.max(1, Math.min(24, Number(e.target.value) || 1)),
                      interestFree: form.payment.installments?.interestFree ?? true,
                    },
                  },
                })
              }
              className="font-mono"
            />
          </Field>
          <div className="pb-2.5">
            <Checkbox
              id="set-interest-free"
              label="Cuotas sin interés"
              checked={form.payment.installments?.interestFree ?? true}
              onChange={(e) =>
                setForm({
                  ...form,
                  payment: {
                    ...form.payment,
                    installments: {
                      count: form.payment.installments?.count ?? 6,
                      interestFree: e.target.checked,
                    },
                  },
                })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-line">
          <div className="space-y-2.5">
            <Checkbox
              id="set-shipping"
              label="Envíos habilitados"
              checked={form.shipping.enabled}
              onChange={(e) =>
                setForm({ ...form, shipping: { ...form.shipping, enabled: e.target.checked } })
              }
            />
            <Input
              value={form.shipping.note ?? ''}
              onChange={(e) =>
                setForm({ ...form, shipping: { ...form.shipping, note: e.target.value } })
              }
              placeholder="Nota de envíos..."
            />
          </div>

          <div className="space-y-2.5">
            <Checkbox
              id="set-pickup"
              label="Retiro en local habilitado"
              checked={form.pickup.enabled}
              onChange={(e) =>
                setForm({ ...form, pickup: { ...form.pickup, enabled: e.target.checked } })
              }
            />
            <Input
              value={form.pickup.note ?? ''}
              onChange={(e) =>
                setForm({ ...form, pickup: { ...form.pickup, note: e.target.value } })
              }
              placeholder="Nota de retiro..."
            />
          </div>
        </div>
      </section>

      {/* Horarios */}
      <section className="rounded-lg border border-line bg-surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">Horarios de atención</h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<LuPlus size={14} />}
            onClick={() =>
              setForm({
                ...form,
                hours: [...form.hours, { days: 'Sábados', open: '09:00', close: '13:00' }],
              })
            }
          >
            Agregar franja
          </Button>
        </div>

        <div className="space-y-2.5">
          {form.hours.map((h, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1.5fr_1fr_1fr_auto] gap-2.5 items-center">
              <Input
                value={h.days}
                onChange={(e) => updateHour(idx, { days: e.target.value })}
                placeholder="Días"
                aria-label={`Días franja ${idx + 1}`}
              />
              <Input
                value={h.open}
                onChange={(e) => updateHour(idx, { open: e.target.value })}
                placeholder="Apertura (08:30)"
                className="font-mono"
                aria-label={`Apertura franja ${idx + 1}`}
              />
              <Input
                value={h.close}
                onChange={(e) => updateHour(idx, { close: e.target.value })}
                placeholder="Cierre (18:30)"
                className="font-mono"
                aria-label={`Cierre franja ${idx + 1}`}
              />
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, hours: form.hours.filter((_, i) => i !== idx) })
                }
                aria-label="Eliminar horario"
                className="h-11 w-11 inline-flex items-center justify-center rounded-lg border border-line text-muted hover:text-danger hover:border-danger cursor-pointer"
              >
                <LuTrash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end pb-4">
        <Button type="submit" variant="primary-ink" size="lg" loading={saving}>
          Guardar configuración del comercio
        </Button>
      </div>
    </form>
  );
}
