import { useEffect } from 'react';
import { useCatalogStore } from '../stores/catalogStore';
import { useQuoteRequestsStore } from '../stores/quoteRequestsStore';
import { useSettingsStore } from '../stores/settingsStore';

export function useLocalStorageSync(storeId: string) {
  useEffect(() => {
    const prefix = `pf:v1:${storeId}:`;
    const onStorage = (e: StorageEvent) => {
      if (!e.key || !e.key.startsWith(prefix)) return;
      if (e.key.endsWith(':quotes')) {
        void useQuoteRequestsStore.getState().hydrate(storeId, true);
      } else if (e.key.endsWith(':settings')) {
        void useSettingsStore.getState().hydrate(storeId, true);
      } else {
        void useCatalogStore.getState().hydrate(storeId, true);
      }
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [storeId]);
}
