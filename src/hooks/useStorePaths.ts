import { useStoreContext } from '../context/StoreContext';
import type { StorePaths } from '../config/paths';

export function useStorePaths(): StorePaths {
  return useStoreContext().paths;
}
