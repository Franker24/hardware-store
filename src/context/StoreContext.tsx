import { createContext, useContext } from 'react';
import { buildStorePaths, type StorePaths } from '../config/paths';
import { BRAND_CONFIG } from '../config/brand.config';

export interface StoreContextValue {
  storeId: string;
  basePath: string;
  isDemo: boolean;
  paths: StorePaths;
}

const defaultPaths = buildStorePaths('/demo');

export const StoreContext = createContext<StoreContextValue>({
  storeId: BRAND_CONFIG.demoStoreId,
  basePath: '/demo',
  isDemo: true,
  paths: defaultPaths,
});

export function useStoreContext(): StoreContextValue {
  return useContext(StoreContext);
}
