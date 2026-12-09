import { create } from 'zustand';
import type { QuoteRequest, QuoteStatus, StoreId } from '../domain/types';
import { localRepository } from '../services/repositories/localRepository';
import { useCatalogStore } from './catalogStore';

interface QuoteRequestsState {
  requests: QuoteRequest[];
  loading: boolean;
  hydratedStoreId: StoreId | null;

  hydrate: (storeId: StoreId, force?: boolean) => Promise<void>;
  createRequest: (
    draft: Omit<QuoteRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'statusHistory'>
  ) => Promise<QuoteRequest>;
  updateStatus: (
    storeId: StoreId,
    id: string,
    status: QuoteStatus,
    note?: string
  ) => Promise<QuoteRequest>;
}

export const useQuoteRequestsStore = create<QuoteRequestsState>((set, get) => ({
  requests: [],
  loading: false,
  hydratedStoreId: null,

  hydrate: async (storeId, force = false) => {
    const current = get();
    if (!force && current.hydratedStoreId === storeId && current.requests.length > 0) {
      return;
    }
    set({ loading: true });
    const list = await localRepository.list(storeId);
    set({ requests: list, loading: false, hydratedStoreId: storeId });
  },

  createRequest: async (draft) => {
    const created = await localRepository.create(draft);
    set((state) => ({
      requests: [created, ...state.requests],
    }));
    await useCatalogStore.getState().recordActivity({
      storeId: created.storeId,
      entityType: 'quote',
      entityId: created.id,
      action: 'created',
      summary: `Nuevo presupuesto de ${created.customerName} (${created.items.length} ítems)`,
    });
    return created;
  },

  updateStatus: async (storeId, id, status, note) => {
    const updated = await localRepository.updateStatus(storeId, id, status, note);
    set((state) => ({
      requests: state.requests.map((q) => (q.id === id ? updated : q)),
    }));
    await useCatalogStore.getState().recordActivity({
      storeId,
      entityType: 'quote',
      entityId: id,
      action: 'status_changed',
      summary: `Consulta de ${updated.customerName} marcada como «${status}»`,
    });
    return updated;
  },
}));
