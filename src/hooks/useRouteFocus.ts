import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function useRouteFocus(): string {
  const { pathname } = useLocation();
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const h1 = document.querySelector<HTMLElement>('main h1');
      if (h1) {
        if (!h1.hasAttribute('tabindex')) {
          h1.setAttribute('tabindex', '-1');
        }
        h1.focus({ preventScroll: true });
        setAnnouncement(h1.textContent?.trim() ?? document.title);
      } else {
        setAnnouncement(document.title);
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return announcement;
}
