import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { DeliveryPreference, QuoteItem, StoreId } from '../domain/types';

export interface StoreQuoteDraft {
  items: QuoteItem[];
  customerName: string;
  customerContact: string;
  deliveryPreference: DeliveryPreference;
  message: string;
}

const emptyDraft: StoreQuoteDraft = {
  items: [],
  customerName: '',
  customerContact: '',
  deliveryPreference: 'undecided',
  message: '',
};

interface QuoteDraftState {
  draftsByStore: Record<StoreId, StoreQuoteDraft>;
  getDraft: (storeId: StoreId) => StoreQuoteDraft;
  addItem: (storeId: StoreId, item: QuoteItem) => void;
  updateQuantity: (storeId: StoreId, productId: string, quantity: number) => void;
  removeItem: (storeId: StoreId, productId: string) => void;
  clearItems: (storeId: StoreId) => void;
  setCustomerFields: (
    storeId: StoreId,
    fields: Partial<Omit<StoreQuoteDraft, 'items'>>
  ) => void;
}

export const useQuoteDraftStore = create<QuoteDraftState>()(
  persist(
    (set, get) => ({
      draftsByStore: {},

      getDraft: (storeId) => get().draftsByStore[storeId] ?? emptyDraft,

      addItem: (storeId, item) =>
        set((state) => {
          const current = state.draftsByStore[storeId] ?? emptyDraft;
          const existingIdx = current.items.findIndex((i) => i.productId === item.productId);
          const nextItems =
            existingIdx >= 0
              ? current.items.map((i, idx) =>
                  idx === existingIdx
                    ? { ...i, quantity: Math.min(999, i.quantity + item.quantity) }
                    : i
                )
              : [...current.items, { ...item, quantity: Math.max(1, Math.min(999, item.quantity)) }];

          return {
            draftsByStore: {
              ...state.draftsByStore,
              [storeId]: { ...current, items: nextItems },
            },
          };
        }),

      updateQuantity: (storeId, productId, quantity) =>
        set((state) => {
          const current = state.draftsByStore[storeId] ?? emptyDraft;
          const clamped = Math.max(1, Math.min(999, Math.round(quantity)));
          return {
            draftsByStore: {
              ...state.draftsByStore,
              [storeId]: {
                ...current,
                items: current.items.map((i) =>
                  i.productId === productId ? { ...i, quantity: clamped } : i
                ),
              },
            },
          };
        }),

      removeItem: (storeId, productId) =>
        set((state) => {
          const current = state.draftsByStore[storeId] ?? emptyDraft;
          return {
            draftsByStore: {
              ...state.draftsByStore,
              [storeId]: {
                ...current,
                items: current.items.filter((i) => i.productId !== productId),
              },
            },
          };
        }),

      clearItems: (storeId) =>
        set((state) => {
          const current = state.draftsByStore[storeId] ?? emptyDraft;
          return {
            draftsByStore: {
              ...state.draftsByStore,
              [storeId]: { ...current, items: [] },
            },
          };
        }),

      setCustomerFields: (storeId, fields) =>
        set((state) => {
          const current = state.draftsByStore[storeId] ?? emptyDraft;
          return {
            draftsByStore: {
              ...state.draftsByStore,
              [storeId]: { ...current, ...fields },
            },
          };
        }),
    }),
    {
      name: 'pf:v1:quote-drafts',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
