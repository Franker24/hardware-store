import { LuArrowLeft, LuCompass } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { Container } from '../components/layout/Container';
import { BRAND_CONFIG } from '../config/brand.config';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle({
    title: `Página no encontrada — ${BRAND_CONFIG.serviceName}`,
    noindex: true,
  });

  return (
    <div className="min-h-dvh bg-paper text-ink flex items-center py-16">
      <Container>
        <div className="max-w-lg rounded-xl border border-line bg-surface p-8 sm:p-10 space-y-5">
          <div className="w-11 h-11 rounded-lg border border-line bg-paper flex items-center justify-center text-accent-ink">
            <LuCompass size={20} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent-ink">Error 404</p>
          <h1 className="text-display-l text-ink">No encontramos esa ruta.</h1>
          <p className="text-sm text-muted leading-relaxed">
            El enlace puede haber cambiado o el producto ya no está publicado en esta demostración.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-ink text-paper text-sm font-medium hover:bg-accent hover:text-ink transition-colors"
            >
              <LuArrowLeft size={15} aria-hidden="true" />
              <span>Ir a la tienda demo</span>
            </Link>
            <Link
              to="/demo/productos"
              className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-line text-sm font-medium text-ink hover:border-ink transition-colors"
            >
              Explorar catálogo
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
