import { create } from 'zustand';
import type { StoreId, StoreSettings } from '../domain/types';
import { localRepository } from '../services/repositories/localRepository';
import { useCatalogStore } from './catalogStore';

interface SettingsState {
  settings: StoreSettings | null;
  loading: boolean;
  hydratedStoreId: StoreId | null;

  hydrate: (storeId: StoreId, force?: boolean) => Promise<void>;
  saveSettings: (settings: StoreSettings) => Promise<StoreSettings>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  loading: false,
  hydratedStoreId: null,

  hydrate: async (storeId, force = false) => {
    const current = get();
    if (!force && current.hydratedStoreId === storeId && current.settings) {
      return;
    }
    set({ loading: true });
    const settings = await localRepository.getSettings(storeId);
    set({ settings, loading: false, hydratedStoreId: storeId });
  },

  saveSettings: async (settings) => {
    const saved = await localRepository.saveSettings(settings);
    set({ settings: saved });
    await useCatalogStore.getState().recordActivity({
      storeId: saved.storeId,
      entityType: 'settings',
      action: 'updated',
      summary: `Configuración del comercio actualizada (${saved.displayName})`,
    });
    return saved;
  },
}));
