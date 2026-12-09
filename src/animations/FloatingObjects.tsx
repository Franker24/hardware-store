import gsap from 'gsap';
import { useEffect, useRef, type ReactNode } from 'react';
import { useMotionPreferences } from '../hooks/useMotionPreferences';

export interface FloatingItem {
  id: string;
  depth: number;
  className: string;
  content: ReactNode;
}

interface FloatingObjectsProps {
  items: FloatingItem[];
  containerRef: React.RefObject<HTMLElement | null>;
}

export function FloatingObjects({ items, containerRef }: FloatingObjectsProps) {
  const { allowAdvancedMotion } = useMotionPreferences();
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !allowAdvancedMotion) return;

    // 1. Nivel interno: flotación yoyo pausada fuera de viewport
    const floatTweens = innerRefs.current.map((el, idx) => {
      if (!el) return null;
      return gsap.to(el, {
        y: idx % 2 === 0 ? -8 : 8,
        duration: 2.6 + idx * 0.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        floatTweens.forEach((tw) => {
          if (!tw) return;
          if (visible) tw.play();
          else tw.pause();
        });
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    // 2. Nivel externo: parallax al puntero con quickTo (sin crear tweens por evento)
    const quickSetters = layerRefs.current.map((el) => {
      if (!el) return null;
      return {
        x: gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power2.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power2.out' }),
        r: gsap.quickTo(el, 'rotation', { duration: 0.7, ease: 'power2.out' }),
      };
    });

    let rafId: number | null = null;
    let lastEvent: MouseEvent | null = null;

    const applyParallax = () => {
      rafId = null;
      if (!lastEvent || !container) return;
      const rect = container.getBoundingClientRect();
      const cx = (lastEvent.clientX - rect.left - rect.width / 2) / rect.width;
      const cy = (lastEvent.clientY - rect.top - rect.height / 2) / rect.height;

      items.forEach((item, idx) => {
        const q = quickSetters[idx];
        if (!q) return;
        q.x(cx * item.depth * 36);
        q.y(cy * item.depth * 36);
        q.r(cx * item.depth * 8);
      });
    };

    const onMove = (e: MouseEvent) => {
      lastEvent = e;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyParallax);
      }
    };

    const onLeave = () => {
      items.forEach((_, idx) => {
        const q = quickSetters[idx];
        if (!q) return;
        q.x(0);
        q.y(0);
        q.r(0);
      });
    };

    container.addEventListener('mousemove', onMove, { passive: true });
    container.addEventListener('mouseleave', onLeave);

    return () => {
      io.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
      floatTweens.forEach((tw) => tw?.kill());
    };
  }, [allowAdvancedMotion, containerRef, items]);

  return (
    <>
      {items.map((item, idx) => (
        <div
          key={item.id}
          ref={(el) => {
            layerRefs.current[idx] = el;
          }}
          className={item.className}
        >
          <div
            ref={(el) => {
              innerRefs.current[idx] = el;
            }}
          >
            {item.content}
          </div>
        </div>
      ))}
    </>
  );
}
