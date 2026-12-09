import { LuMail, LuMapPin, LuPhone } from 'react-icons/lu';
import { WhatsAppIcon } from '../../components/icons/WhatsAppIcon';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Container } from '../../components/layout/Container';
import { DemoMapPreview } from '../../features/store-home/StorefrontHomeSections';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useStorePaths } from '../../hooks/useStorePaths';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useSettingsStore } from '../../stores/settingsStore';

export default function LocationPage() {
  const paths = useStorePaths();
  const settings = useSettingsStore((s) => s.settings);

  useDocumentTitle({
    title: 'Dónde estamos — Ferretería PUNTO FIRME (demo)',
    description: 'Dirección de ejemplo, horarios, retiro y envíos de la tienda demostrativa.',
    noindex: true,
  });

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp,
    `Hola ${settings?.displayName ?? 'Ferretería PUNTO FIRME'}, quisiera consultar por ubicación y horarios (demo).`
  );

  return (
    <div className="py-8 md:py-12">
      <Container>
        <Breadcrumbs items={[{ label: 'Inicio', to: paths.home }, { label: 'Dónde estamos' }]} />

        <div className="pb-6 mb-8 border-b border-line">
          <p className="text-label-mono text-accent-ink">Datos de ejemplo</p>
          <h1 className="text-h1 text-ink mt-1">Ubicación y contacto</h1>
          <p className="text-sm text-muted mt-2 max-w-2xl">
            Todos los datos de contacto y horarios mostrados en esta página pertenecen a la demostración y pueden editarse desde Configuración en el panel administrativo.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-line bg-surface p-6 space-y-4">
              <div className="flex items-start gap-3">
                <LuMapPin size={18} strokeWidth={1.5} className="text-accent-ink mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-mono text-muted uppercase">Dirección (ejemplo)</p>
                  <p className="font-medium text-ink mt-0.5">{settings?.address ?? 'Sin definir'}</p>
                  <p className="text-xs text-muted">
                    {[settings?.city, settings?.province].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-line">
                <LuPhone size={18} strokeWidth={1.5} className="text-accent-ink mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-mono text-muted uppercase">Teléfono (ejemplo)</p>
                  <p className="font-mono text-sm text-ink mt-0.5">{settings?.phone ?? 'Sin definir'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-line">
                <LuMail size={18} strokeWidth={1.5} className="text-accent-ink mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-mono text-muted uppercase">Correo (ejemplo)</p>
                  <p className="font-mono text-sm text-ink mt-0.5">{settings?.email ?? 'Sin definir'}</p>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-whatsapp text-surface text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>

            <div className="rounded-xl border border-line bg-surface p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Horarios de atención</h2>
              <dl className="divide-y divide-line text-sm">
                {settings?.hours.map((h) => (
                  <div key={h.days} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-muted">{h.days}</dt>
                    <dd className="font-mono text-ink tabular-nums">
                      {h.closed ? 'Cerrado' : `${h.open} – ${h.close}`}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-line bg-surface p-6 space-y-3 text-sm">
              <h2 className="font-display text-lg font-bold text-ink">Retiro y envíos</h2>
              <p className="text-muted">
                <strong className="text-ink">Retiro en local:</strong>{' '}
                {settings?.pickup.enabled ? settings.pickup.note : 'Deshabilitado en configuración.'}
              </p>
              <p className="text-muted">
                <strong className="text-ink">Envíos:</strong>{' '}
                {settings?.shipping.enabled ? settings.shipping.note : 'Deshabilitado en configuración.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <DemoMapPreview
              mapEmbedUrl={settings?.mapEmbedUrl}
              address={settings?.address}
              city={settings?.city}
              province={settings?.province}
              displayName={settings?.displayName}
              directionsNote={settings?.directionsNote}
              hoursLabel={
                settings?.hours?.[0]
                  ? `${settings.hours[0].days}: ${settings.hours[0].open} – ${settings.hours[0].close}`
                  : undefined
              }
            />
            {settings?.directionsNote && (
              <div className="rounded-lg border border-line bg-surface p-4 text-sm text-muted">
                <span className="font-medium text-ink">Cómo llegar: </span>
                {settings.directionsNote}
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
