import { Outlet } from 'react-router-dom';
import { ToastViewport } from '../components/ui/ToastViewport';
import { useRouteFocus } from '../hooks/useRouteFocus';

export function RootLayout() {
  const announcement = useRouteFocus();

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
      <Outlet />
      <ToastViewport />
    </>
  );
}
