import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { BRAND_CONFIG } from '../config/brand.config';
import { buildStorePaths } from '../config/paths';
import { StoreContext } from '../context/StoreContext';
import { useLocalStorageSync } from '../hooks/useLocalStorageSync';
import { useCatalogStore } from '../stores/catalogStore';
import { useQuoteRequestsStore } from '../stores/quoteRequestsStore';
import { useSettingsStore } from '../stores/settingsStore';

export default function DemoStoreLayout() {
  const storeId = BRAND_CONFIG.demoStoreId;
  const basePath = '/demo';
  const paths = buildStorePaths(basePath);

  useEffect(() => {
    void useCatalogStore.getState().hydrate(storeId);
    void useSettingsStore.getState().hydrate(storeId);
    void useQuoteRequestsStore.getState().hydrate(storeId);
  }, [storeId]);

  useLocalStorageSync(storeId);

  return (
    <StoreContext.Provider value={{ storeId, basePath, isDemo: true, paths }}>
      <Outlet />
    </StoreContext.Provider>
  );
}
