import { useState } from 'react';
import { cn } from '../../utils/cn';
import { TechnicalToolIllustration } from '../icons/TechnicalToolIllustration';

interface ProductImageProps {
  src?: string;
  alt: string;
  visualType?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function ProductImage({
  src,
  alt,
  visualType,
  width = 800,
  height = 800,
  priority = false,
  className,
  imgClassName,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  const isSvgToken = !src || src.startsWith('svg://') || failed;
  const svgKind = src?.startsWith('svg://') ? src.replace('svg://', '') : visualType;

  return (
    <div
      className={cn(
        'relative aspect-square w-full overflow-hidden bg-paper-deep select-none',
        className
      )}
    >
      {isSvgToken ? (
        <div role="img" aria-label={alt} className="w-full h-full flex items-center justify-center p-4">
          <TechnicalToolIllustration kind={svgKind} className={cn('w-full h-full transition-transform duration-300', imgClassName)} />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={cn(
            'w-full h-full object-contain p-3 transition-transform duration-300',
            imgClassName
          )}
        />
      )}
    </div>
  );
}
