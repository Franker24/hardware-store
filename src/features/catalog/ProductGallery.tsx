import { useState } from 'react';
import { ProductImage } from '../../components/ui/ProductImage';
import type { ProductImage as ProductImageType } from '../../domain/types';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import { cn } from '../../utils/cn';

interface ProductGalleryProps {
  images: ProductImageType[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });
  const { finePointer, reducedMotion } = useMotionPreferences();

  const current = images[selectedIndex] ?? images[0];
  const allowZoom = finePointer && !reducedMotion && current && !current.src.startsWith('svg://');

  return (
    <div className="space-y-3">
      {/* Imagen principal desktop/móvil */}
      <div
        onMouseMove={(e) => {
          if (!allowZoom) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setZoomOrigin({ x, y, active: true });
        }}
        onMouseLeave={() => setZoomOrigin((prev) => ({ ...prev, active: false }))}
        className="relative rounded-xl overflow-hidden bg-paper-deep border border-line"
      >
        <div
          className="transition-transform duration-200 ease-out"
          style={
            allowZoom && zoomOrigin.active
              ? {
                  transform: 'scale(1.38)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }
              : undefined
          }
        >
          <ProductImage
            src={current?.src}
            alt={current?.alt ?? productName}
            visualType={current?.visualType}
            width={current?.width ?? 800}
            height={current?.height ?? 800}
            priority
          />
        </div>
      </div>

      {/* Miniaturas si hay más de una imagen */}
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {images.map((img, idx) => (
            <button
              key={`${img.src}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`Ver imagen ${idx + 1} de ${productName}`}
              aria-pressed={idx === selectedIndex}
              className={cn(
                'w-20 h-20 rounded-lg overflow-hidden border transition-colors shrink-0 cursor-pointer',
                idx === selectedIndex ? 'border-ink ring-1 ring-ink' : 'border-line opacity-75 hover:opacity-100'
              )}
            >
              <ProductImage
                src={img.src}
                alt={img.alt}
                visualType={img.visualType}
                width={160}
                height={160}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
