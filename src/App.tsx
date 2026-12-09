import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('PUNTO FIRME runtime error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-paper text-ink flex items-center justify-center p-6">
          <div className="max-w-md rounded-xl border border-line bg-surface p-7 space-y-4">
            <p className="font-mono text-xs uppercase text-accent-ink">PUNTO FIRME</p>
            <h1 className="font-display text-xl font-bold">Ocurrió un inconveniente inesperado</h1>
            <p className="text-sm text-muted leading-relaxed">
              Recargá la página para continuar. Si el problema persiste, podés volver al inicio comercial.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-10 px-4 rounded-lg bg-ink text-paper text-sm font-medium cursor-pointer"
              >
                Recargar página
              </button>
              <a
                href="/demo"
                className="inline-flex items-center h-10 px-4 rounded-lg border border-line text-sm font-medium text-ink"
              >
                Ir a la tienda demo
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  return (
    <AppErrorBoundary>
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <RouterProvider router={router} />
    </AppErrorBoundary>
  );
}

