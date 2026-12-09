import { zodResolver } from '@hookform/resolvers/zod';
import {
  LuArrowRight,
  LuChevronDown,
  LuCircleCheck,
  LuCopy,
  LuInfo,
  LuTrash2,
} from 'react-icons/lu';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { WhatsAppIcon } from '../../components/icons/WhatsAppIcon';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { EmptyState } from '../../components/ui/EmptyState';
import { Field } from '../../components/ui/Field';
import { Input, Textarea } from '../../components/ui/Input';
import { ProductImage } from '../../components/ui/ProductImage';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { Select } from '../../components/ui/Select';
import { useStoreContext } from '../../context/StoreContext';
import { buildQuoteWhatsAppMessage } from '../../domain/quote';
import { quoteFormSchema } from '../../domain/schemas';
import { useQuote } from '../../hooks/useQuote';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useSettingsStore } from '../../stores/settingsStore';
import { useToastStore } from '../../stores/toastStore';
import { formatARS } from '../../utils/format';

type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export function QuoteBuilder() {
  const { isDemo, paths } = useStoreContext();
  const {
    draft,
    items,
    updateQuantity,
    removeItem,
    clearItems,
    setCustomerFields,
    submitQuote,
  } = useQuote();
  const settings = useSettingsStore((s) => s.settings);
  const pushToast = useToastStore((s) => s.push);

  const [submittedResult, setSubmittedResult] = useState<{
    requestId: string;
    whatsappUrl: string;
    fullMessage: string;
    wasTruncated: boolean;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      customerName: draft.customerName,
      customerContact: draft.customerContact,
      deliveryPreference: draft.deliveryPreference,
      message: draft.message,
      consent: false,
    },
  });

  const watchedName = watch('customerName');
  const watchedContact = watch('customerContact');
  const watchedDelivery = watch('deliveryPreference');
  const watchedMessage = watch('message');

  const livePreview = useMemo(() => {
    return buildQuoteWhatsAppMessage({
      storeName: settings?.displayName ?? 'Ferretería PUNTO FIRME',
      isDemo,
      customerName: watchedName || 'Tu nombre',
      customerContact: watchedContact || 'Tu teléfono o contacto',
      deliveryPreference: watchedDelivery,
      message: watchedMessage,
      items,
    });
  }, [isDemo, items, settings?.displayName, watchedContact, watchedDelivery, watchedMessage, watchedName]);

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast({
        title: 'Mensaje copiado',
        description: 'Podés pegarlo directamente en WhatsApp.',
        variant: 'success',
      });
    } catch {
      pushToast({
        title: 'No se pudo copiar automáticamente',
        description: 'Seleccioná el texto de la vista previa para copiarlo.',
        variant: 'warning',
      });
    }
  };

  const onSubmit = async (values: QuoteFormValues) => {
    setSubmitting(true);
    try {
      setCustomerFields({
        customerName: values.customerName,
        customerContact: values.customerContact,
        deliveryPreference: values.deliveryPreference,
        message: values.message ?? '',
      });
      const res = await submitQuote({
        customerName: values.customerName,
        customerContact: values.customerContact,
        deliveryPreference: values.deliveryPreference,
        message: values.message,
      });

      setSubmittedResult({
        requestId: res.request.id,
        whatsappUrl: res.whatsappUrl,
        fullMessage: res.fullMessage,
        wasTruncated: res.wasTruncated,
      });

      pushToast({
        title: 'Consulta registrada en la demo',
        description: 'Ya podés verla también en el panel administrativo.',
        variant: 'success',
      });

      window.open(res.whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      pushToast({
        title: 'Error al generar presupuesto',
        description: err instanceof Error ? err.message : 'Intentá nuevamente.',
        variant: 'danger',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div className="max-w-2xl mx-auto border border-line rounded-xl bg-surface p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-full bg-sage-soft text-sage-ink flex items-center justify-center shrink-0">
            <LuCircleCheck size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div>
            <p className="text-label-mono text-sage-ink">Presupuesto generado</p>
            <h2 className="font-display text-2xl font-bold text-ink mt-1">
              Tu solicitud quedó lista para enviar
            </h2>
            <p className="text-sm text-muted mt-2 leading-relaxed">
              Registramos esta consulta de ejemplo con el código{' '}
              <span className="font-mono text-ink">{submittedResult.requestId}</span>. Si WhatsApp no se abrió automáticamente, usá el botón verde abajo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={submittedResult.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-whatsapp text-surface text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Abrir en WhatsApp</span>
          </a>

          <Button
            variant="secondary"
            leftIcon={<LuCopy size={15} strokeWidth={1.5} />}
            onClick={() => handleCopyMessage(submittedResult.fullMessage)}
          >
            Copiar mensaje completo
          </Button>

          <Link
            to={paths.adminQuotes}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-ink bg-ink text-paper text-sm font-medium hover:bg-accent hover:text-ink hover:border-accent transition-colors"
          >
            <span>Ver esta consulta en el panel (demo)</span>
            <LuArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              clearItems();
              setSubmittedResult(null);
            }}
            className="text-xs font-medium text-muted hover:text-ink underline underline-offset-4 cursor-pointer"
          >
            Limpiar lista y armar un presupuesto nuevo
          </button>
          <Link
            to={paths.products}
            className="text-xs font-medium text-accent-ink hover:underline underline-offset-4"
          >
            Seguir explorando el catálogo →
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Todavía no agregaste productos a tu presupuesto"
        description="Recorré el catálogo, elegí las herramientas o materiales que necesitás y armá una consulta ordenada para enviar por WhatsApp."
        actionLabel="Explorar catálogo"
        onAction={() => {
          window.location.href = paths.products;
        }}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Lista de productos */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-line">
          <p className="text-sm text-muted">
            <span className="font-mono font-medium text-ink tabular-nums">{items.length}</span>{' '}
            {items.length === 1 ? 'artículo seleccionado' : 'artículos seleccionados'}
          </p>
          <button
            type="button"
            onClick={clearItems}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline underline-offset-4 cursor-pointer"
          >
            <LuTrash2 size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Vaciar presupuesto</span>
          </button>
        </div>

        <ul className="divide-y divide-line border-b border-line">
          {items.map((item) => (
            <li key={item.productId} className="py-4 flex gap-4 items-start">
              <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-line bg-paper-deep">
                <ProductImage
                  src={item.imageSrc}
                  alt={item.productName}
                  visualType={item.visualType}
                  width={160}
                  height={160}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm sm:text-base font-medium text-ink leading-snug">
                      {item.productName}
                    </p>
                    <p className="text-xs font-mono text-muted mt-0.5">
                      {[item.brandName, item.model, item.sku].filter(Boolean).join(' · ') || 'Código a confirmar'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Quitar ${item.productName}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md text-muted hover:text-danger hover:bg-paper-deep transition-colors shrink-0 cursor-pointer"
                  >
                    <LuTrash2 size={16} strokeWidth={1.5} />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <QuantityStepper
                    compact
                    value={item.quantity}
                    onChange={(qty) => updateQuantity(item.productId, qty)}
                    label={`Cantidad de ${item.productName}`}
                  />
                  <div className="text-right">
                    {item.unitPriceRef ? (
                      <p className="font-mono text-xs text-muted tabular-nums">
                        Ref. unitario: <span className="text-ink font-medium">{formatARS(item.unitPriceRef)}</span>
                      </p>
                    ) : (
                      <p className="font-mono text-xs text-accent-ink">Precio a consultar</p>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="rounded-lg border border-line bg-paper/70 p-4 flex items-start gap-3 text-xs text-muted leading-relaxed">
          <LuInfo size={16} strokeWidth={1.5} className="text-accent-ink shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Este presupuesto no es un carrito de compra ni suma un importe final obligatorio. Los precios de referencia y el stock real se confirman directamente con el comercio.
          </p>
        </div>
      </div>

      {/* Formulario sticky */}
      <aside className="lg:col-span-5 lg:sticky lg:top-24 border border-line rounded-xl bg-surface p-5 sm:p-6 space-y-5">
        <div>
          <p className="text-label-mono text-accent-ink">Paso final</p>
          <h2 className="font-display text-xl font-bold text-ink mt-1">
            Completá tus datos para consultar
          </h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field
            label="Tu nombre o razón social"
            htmlFor="quote-name"
            required
            error={errors.customerName?.message}
          >
            <Input
              id="quote-name"
              placeholder="Ej. Ana Pérez (no ingreses datos reales)"
              aria-describedby={errors.customerName ? 'quote-name-error' : undefined}
              {...register('customerName')}
            />
          </Field>

          <Field
            label="Teléfono, WhatsApp o correo"
            htmlFor="quote-contact"
            required
            error={errors.customerContact?.message}
          >
            <Input
              id="quote-contact"
              placeholder="Ej. 11 5555-0000"
              aria-describedby={errors.customerContact ? 'quote-contact-error' : undefined}
              {...register('customerContact')}
            />
          </Field>

          <Field label="Preferencia de entrega" htmlFor="quote-delivery">
            <Select id="quote-delivery" {...register('deliveryPreference')}>
              <option value="undecided">A coordinar con el comercio</option>
              {settings?.pickup.enabled && (
                <option value="pickup">Retiro en local (demostrativo)</option>
              )}
              {settings?.shipping.enabled && (
                <option value="shipping">Envío a domicilio / obra (demostrativo)</option>
              )}
            </Select>
          </Field>

          <Field
            label="Mensaje adicional (opcional)"
            htmlFor="quote-message"
            error={errors.message?.message}
          >
            <Textarea
              id="quote-message"
              placeholder="Indicá horarios de retiro, localidad o aclaraciones..."
              className="min-h-[84px]"
              {...register('message')}
            />
          </Field>

          <details className="rounded-lg border border-line bg-paper/50 p-3 text-xs">
            <summary className="flex items-center justify-between font-medium text-ink cursor-pointer select-none">
              <span>Vista previa del mensaje para WhatsApp</span>
              <LuChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />
            </summary>
            <pre className="mt-3 whitespace-pre-wrap font-mono text-[11px] text-muted leading-relaxed">
              {livePreview.fullMessage}
            </pre>
          </details>

          <Field label="" htmlFor="quote-consent" error={errors.consent?.message}>
            <Checkbox
              id="quote-consent"
              label="Entiendo que es una tienda demostrativa con datos ficticios y que no se realiza ningún pago online."
              {...register('consent')}
            />
          </Field>

          <div className="pt-2 space-y-2.5">
            <Button
              type="submit"
              variant="whatsapp"
              size="lg"
              loading={submitting}
              leftIcon={<WhatsAppIcon className="w-4 h-4" />}
              className="w-full"
            >
              Enviar presupuesto por WhatsApp
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="md"
              leftIcon={<LuCopy size={15} strokeWidth={1.5} />}
              onClick={() => handleCopyMessage(livePreview.fullMessage)}
              className="w-full"
            >
              Copiar mensaje
            </Button>
          </div>

          {!settings?.whatsapp && (
            <p className="text-[11px] text-muted text-center">
              Sin número fijo configurado en la demo: WhatsApp te permitirá elegir un contacto de prueba.
            </p>
          )}
        </form>
      </aside>
    </div>
  );
}

export function FloatingWhatsAppLink({ hasMobileBottomBar }: { hasMobileBottomBar: boolean }) {
  const settings = useSettingsStore((s) => s.settings);
  const { isDemo } = useStoreContext();

  const href = buildWhatsAppUrl(
    settings?.whatsapp,
    `Hola ${settings?.displayName ?? 'Ferretería PUNTO FIRME'}, quisiera hacer una consulta${isDemo ? ' (demo)' : ''}.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp"
      className={`fixed right-4 z-40 inline-flex items-center gap-2 h-11 px-4 rounded-full bg-whatsapp text-surface shadow-lg hover:opacity-95 transition-all ${
        hasMobileBottomBar ? 'bottom-20 md:bottom-5' : 'bottom-5'
      }`}
    >
      <WhatsAppIcon className="w-4 h-4 shrink-0" />
      <span className="hidden md:inline text-xs font-medium whitespace-nowrap">
        Consultar por WhatsApp
      </span>
    </a>
  );
}
