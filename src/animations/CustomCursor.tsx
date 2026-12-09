import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useMotionPreferences } from '../hooks/useMotionPreferences';

export function CustomCursor() {
  const { finePointer, reducedMotion } = useMotionPreferences();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const enabled = finePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('pf-custom-cursor');
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    document.documentElement.classList.add('pf-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let hidden = document.hidden;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest('a, button, [role="button"], input, select, summary'));
      const isMagnetic = Boolean(target?.closest('[data-magnetic="true"]'));

      ring.classList.toggle('scale-150', isInteractive && !isMagnetic);
      ring.classList.toggle('scale-[1.8]', isMagnetic);
    };

    const tick = () => {
      if (hidden) return;
      ringX += (mouseX - ringX) * 0.14;
      ringY += (mouseY - ringY) * 0.14;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    };

    const onVisibilityChange = () => {
      hidden = document.hidden;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    gsap.ticker.add(tick);

    return () => {
      document.documentElement.classList.remove('pf-custom-cursor');
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      gsap.ticker.remove(tick);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-accent pointer-events-none z-[130] will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-9 h-9 rounded-full border border-accent/45 pointer-events-none z-[129] transition-transform duration-200 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      />
    </>
  );
}
