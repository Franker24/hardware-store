import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Container } from '../../components/layout/Container';
import { QuoteBuilder } from '../../features/quote/QuoteBuilder';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useStorePaths } from '../../hooks/useStorePaths';

export default function QuotePage() {
  const paths = useStorePaths();

  useDocumentTitle({
    title: 'Presupuesto — Ferretería PUNTO FIRME (demo)',
    description: 'Armá tu solicitud de presupuesto múltiple y enviala por WhatsApp.',
    noindex: true,
  });

  return (
    <div className="py-8 md:py-12">
      <Container>
        <Breadcrumbs items={[{ label: 'Inicio', to: paths.home }, { label: 'Presupuesto' }]} />

        <div className="pb-6 mb-8 border-b border-line">
          <p className="text-label-mono text-accent-ink">Cotizador múltiple</p>
          <h1 className="text-h1 text-ink mt-1">Tu lista de presupuesto</h1>
          <p className="text-sm text-muted mt-2 max-w-2xl">
            Ajustá cantidades, completá tus datos de contacto y enviá el detalle estructurado por WhatsApp. Al enviarlo, la consulta también aparecerá en el panel administrativo.
          </p>
        </div>

        <QuoteBuilder />
      </Container>
    </div>
  );
}
