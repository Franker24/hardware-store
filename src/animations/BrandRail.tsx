import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef, useState, type PointerEvent, type ReactNode, type WheelEvent } from 'react';
import { MOTION_TOKENS } from '../config/motion.config';
import { useMotionPreferences } from '../hooks/useMotionPreferences';
import { cn } from '../utils/cn';
import { ensureGsapSetup } from './gsap.setup';

interface BrandRailProps {
  children: ReactNode;
  className?: string;
}

/**
 * Marquee horizontal continuo de logos de marcas con GSAP + pausa al pasar el puntero,
 * arrastre libre con el mouse/táctil para explorar y fallback accesible.
 */
export function BrandRail({ children, className }: BrandRailProps) {
  const { reducedMotion } = useMotionPreferences();
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const dragRef = useRef({ active: false, pointerId: -1, lastX: 0, startX: 0, moved: false });
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  useGSAP(
    () => {
      ensureGsapSetup();
      const track = trackRef.current;
      if (!track) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        gsap.set(track, { xPercent: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        tweenRef.current = gsap.fromTo(
          track,
          { xPercent: 0 },
          {
            xPercent: -50,
            duration: 36,
            ease: 'none',
            repeat: -1,
          }
        );
      });

      return () => {
        tweenRef.current?.kill();
        tweenRef.current = null;
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  const scrubByDelta = (deltaX: number) => {
    const track = trackRef.current;
    const tween = tweenRef.current;
    if (!track || !tween) return;
    const halfWidth = Math.max(1, track.scrollWidth / 2);
    const wrap = gsap.utils.wrap(0, 1);
    tween.progress(wrap(tween.progress() - deltaX / halfWidth));
  };

  const handlePause = () => {
    setHovered(true);
    tweenRef.current?.pause();
  };

  const handleResume = () => {
    setHovered(false);
    if (!dragRef.current.active) {
      tweenRef.current?.resume();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    handlePause();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      startX: e.clientX,
      moved: false,
    };
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const deltaX = e.clientX - dragRef.current.lastX;
    if (Math.abs(e.clientX - dragRef.current.startX) > 6) {
      dragRef.current.moved = true;
    }
    dragRef.current.lastX = e.clientX;
    scrubByDelta(deltaX);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(dragRef.current.pointerId)) {
        e.currentTarget.releasePointerCapture(dragRef.current.pointerId);
      }
    } catch {
      // Ignore
    }
    if (!hovered) {
      tweenRef.current?.resume();
    }
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (delta === 0) return;
    e.preventDefault();
    scrubByDelta(-delta);
  };

  if (reducedMotion) {
    return (
      <div className={cn('overflow-x-auto no-scrollbar', className)}>
        <div className="flex items-center gap-12 w-max py-2">{children}</div>
      </div>
    );
  }

  return (
    <div
      ref={sectionRef}
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
      onFocusCapture={handlePause}
      onBlurCapture={handleResume}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onWheel={handleWheel}
      onClickCapture={(e) => {
        if (dragRef.current.moved) {
          e.preventDefault();
          e.stopPropagation();
          dragRef.current.moved = false;
        }
      }}
      className={cn(
        'overflow-hidden select-none touch-pan-y',
        dragging ? 'cursor-grabbing' : 'cursor-grab',
        className
      )}
    >
      <div ref={trackRef} className="flex w-max items-center will-change-transform">
        <div className="flex items-center gap-10 sm:gap-16 pr-10 sm:pr-16 shrink-0">
          {children}
        </div>
        <div
          className="flex items-center gap-10 sm:gap-16 pr-10 sm:pr-16 shrink-0"
          aria-hidden="true"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
