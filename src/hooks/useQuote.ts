import { useCallback } from 'react';
import { useStoreContext } from '../context/StoreContext';
import { buildQuoteWhatsAppMessage } from '../domain/quote';
import type { DeliveryPreference, Product } from '../domain/types';
import { buildWhatsAppUrl } from '../services/whatsapp';
import { useCatalogStore } from '../stores/catalogStore';
import { useQuoteDraftStore } from '../stores/quoteDraftStore';
import { useQuoteRequestsStore } from '../stores/quoteRequestsStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useToastStore } from '../stores/toastStore';

export function useQuote() {
  const { storeId, isDemo, paths } = useStoreContext();
  const draftsByStore = useQuoteDraftStore((s) => s.draftsByStore);
  const addItem = useQuoteDraftStore((s) => s.addItem);
  const updateQuantity = useQuoteDraftStore((s) => s.updateQuantity);
  const removeItem = useQuoteDraftStore((s) => s.removeItem);
  const clearItems = useQuoteDraftStore((s) => s.clearItems);
  const setCustomerFields = useQuoteDraftStore((s) => s.setCustomerFields);

  const createRequest = useQuoteRequestsStore((s) => s.createRequest);
  const brands = useCatalogStore((s) => s.brands);
  const settings = useSettingsStore((s) => s.settings);
  const pushToast = useToastStore((s) => s.push);

  const draft = draftsByStore[storeId] ?? {
    items: [],
    customerName: '',
    customerContact: '',
    deliveryPreference: 'undecided' as DeliveryPreference,
    message: '',
  };

  const totalUnits = draft.items.reduce((acc, i) => acc + i.quantity, 0);

  const addProductToQuote = useCallback(
    (product: Product, quantity = 1, unitPriceRef?: number) => {
      const brandName = product.brandId
        ? brands.find((b) => b.id === product.brandId)?.name
        : undefined;
      addItem(storeId, {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        model: product.model,
        brandName,
        imageSrc: product.images[0]?.src,
        visualType: product.images[0]?.visualType,
        quantity,
        unitPriceRef,
      });

      pushToast({
        title: 'Agregado al presupuesto',
        description: `${quantity} × ${product.name}`,
        variant: 'success',
        action: {
          label: 'Ver presupuesto',
          to: paths.quote,
        },
      });
    },
    [addItem, brands, paths.quote, pushToast, storeId]
  );

  const submitQuote = useCallback(
    async (payload: {
      customerName: string;
      customerContact: string;
      deliveryPreference: DeliveryPreference;
      message?: string;
    }) => {
      if (draft.items.length === 0) {
        throw new Error('Agregá al menos un producto antes de enviar el presupuesto.');
      }

      const created = await createRequest({
        storeId,
        customerName: payload.customerName,
        customerContact: payload.customerContact,
        deliveryPreference: payload.deliveryPreference,
        message: payload.message,
        items: draft.items,
        source: 'storefront',
      });

      const storeName = settings?.displayName ?? 'Ferretería PUNTO FIRME';
      const built = buildQuoteWhatsAppMessage({
        storeName,
        isDemo,
        customerName: payload.customerName,
        customerContact: payload.customerContact,
        deliveryPreference: payload.deliveryPreference,
        message: payload.message,
        items: draft.items,
      });

      const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp, built.urlMessage);

      return {
        request: created,
        whatsappUrl,
        fullMessage: built.fullMessage,
        wasTruncated: built.wasTruncated,
      };
    },
    [createRequest, draft.items, isDemo, settings?.displayName, settings?.whatsapp, storeId]
  );

  return {
    draft,
    items: draft.items,
    totalUnits,
    addProductToQuote,
    updateQuantity: (productId: string, qty: number) => updateQuantity(storeId, productId, qty),
    removeItem: (productId: string) => removeItem(storeId, productId),
    clearItems: () => clearItems(storeId),
    setCustomerFields: (fields: Partial<Omit<typeof draft, 'items'>>) =>
      setCustomerFields(storeId, fields),
    submitQuote,
  };
}
