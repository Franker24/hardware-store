import { formatARS } from '../utils/format';
import type { DeliveryPreference, QuoteItem } from './types';

const MAX_WHATSAPP_CHARS = 1800;

export function buildQuoteWhatsAppMessage(params: {
  storeName: string;
  isDemo: boolean;
  customerName: string;
  customerContact: string;
  deliveryPreference?: DeliveryPreference;
  message?: string;
  items: QuoteItem[];
}): { urlMessage: string; fullMessage: string; wasTruncated: boolean } {
  const header = params.isDemo
    ? `Hola, quiero consultar un presupuesto (${params.storeName} — demo).`
    : `Hola, quiero consultar un presupuesto (${params.storeName}).`;

  const deliveryLabel =
    params.deliveryPreference === 'pickup'
      ? 'Retiro en el local'
      : params.deliveryPreference === 'shipping'
        ? 'Envío a domicilio / obra'
        : 'A coordinar';

  const footerLines = [
    params.message ? `Mensaje: ${params.message}` : null,
    `Preferencia de entrega: ${deliveryLabel}`,
    'Precios y stock a confirmar por el comercio.',
  ].filter(Boolean) as string[];

  const contactBlock = [
    `Nombre: ${params.customerName}`,
    `Contacto: ${params.customerContact}`,
  ];

  const allItemLines = params.items.map((item, idx) => {
    const code = item.sku ? ` — Cód. ${item.sku}` : item.model ? ` — Mod. ${item.model}` : '';
    const ref = item.unitPriceRef ? ` (ref. ${formatARS(item.unitPriceRef)})` : '';
    return `${idx + 1}. ${item.productName}${code} × ${item.quantity}${ref}`;
  });

  const fullMessage = [
    header,
    '',
    ...contactBlock,
    '',
    'Productos:',
    ...allItemLines,
    '',
    ...footerLines,
  ].join('\n');

  if (fullMessage.length <= MAX_WHATSAPP_CHARS) {
    return { urlMessage: fullMessage, fullMessage, wasTruncated: false };
  }

  // Recortar de forma segura si excede 1.800 caracteres para URL de WhatsApp
  const includedLines: string[] = [];
  for (let i = 0; i < allItemLines.length; i++) {
    const remaining = allItemLines.length - (i + 1);
    const suffix = remaining > 0 ? `... y ${remaining} producto${remaining === 1 ? '' : 's'} más` : '';
    const candidate = [
      header,
      '',
      ...contactBlock,
      '',
      'Productos:',
      ...includedLines,
      allItemLines[i],
      ...(suffix ? [suffix] : []),
      '',
      ...footerLines,
    ].join('\n');
    if (candidate.length > MAX_WHATSAPP_CHARS && includedLines.length > 0) {
      break;
    }
    includedLines.push(allItemLines[i]);
  }

  const omitted = allItemLines.length - includedLines.length;
  const urlMessage = [
    header,
    '',
    ...contactBlock,
    '',
    'Productos:',
    ...includedLines,
    ...(omitted > 0 ? [`... y ${omitted} producto${omitted === 1 ? '' : 's'} más`] : []),
    '',
    ...footerLines,
  ].join('\n');

  return { urlMessage, fullMessage, wasTruncated: omitted > 0 };
}

export function buildSingleProductWhatsAppMessage(params: {
  storeName: string;
  isDemo: boolean;
  productName: string;
  sku?: string;
  model?: string;
  quantity: number;
}): string {
  const code = params.sku ? ` (Cód. ${params.sku})` : params.model ? ` (Mod. ${params.model})` : '';
  const suffix = params.isDemo ? ' [Consulta de demostración]' : '';
  return `Hola ${params.storeName}, quiero consultar disponibilidad y precio por ${params.quantity} × ${params.productName}${code}.${suffix}`;
}
