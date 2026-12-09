import { useEffect } from 'react';

interface UseDocumentTitleOptions {
  title: string;
  description?: string;
  noindex?: boolean;
}

export function useDocumentTitle({ title, description, noindex = false }: UseDocumentTitleOptions) {
  useEffect(() => {
    document.title = title;

    if (description) {
      let descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!descEl) {
        descEl = document.createElement('meta');
        descEl.name = 'description';
        document.head.appendChild(descEl);
      }
      descEl.content = description;
    }

    let robotsEl = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (noindex) {
      if (!robotsEl) {
        robotsEl = document.createElement('meta');
        robotsEl.name = 'robots';
        document.head.appendChild(robotsEl);
      }
      robotsEl.content = 'noindex, nofollow';
    } else if (robotsEl) {
      robotsEl.content = 'index, follow';
    }
  }, [title, description, noindex]);
}
