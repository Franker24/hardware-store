export const STORAGE_SCHEMA_VERSION = 'v1';

export function buildStorageKey(storeId: string, entity: string): string {
  return `pf:${STORAGE_SCHEMA_VERSION}:${storeId}:${entity}`;
}

export function safeGetItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function safeSetItem<T>(key: string, value: T): { ok: true } | { ok: false; error: string } {
  if (typeof window === 'undefined') return { ok: true };
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      return {
        ok: false,
        error: 'Se alcanzó el límite de almacenamiento del navegador. Quitá imágenes grandes o restaurá los datos de demostración.',
      };
    }
    return {
      ok: false,
      error: 'No se pudo guardar en el almacenamiento local del navegador.',
    };
  }
}

export function clearStoreStorage(storeId: string): void {
  if (typeof window === 'undefined') return;
  const prefix = `pf:${STORAGE_SCHEMA_VERSION}:${storeId}:`;
  const keysToRemove: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(prefix)) {
      keysToRemove.push(k);
    }
  }
  keysToRemove.forEach((k) => window.localStorage.removeItem(k));
}

export async function compressImageToWebP(file: File, maxDimension = 800): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('El archivo seleccionado no es una imagen válida.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('La imagen supera los 8 MB permitidos antes de comprimir.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('No se pudo procesar la imagen.'));
    el.src = dataUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar el lienzo de compresión.');

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  const webp = canvas.toDataURL('image/webp', 0.82);

  if (webp.length > 420_000) {
    return canvas.toDataURL('image/webp', 0.65);
  }
  return webp;
}
