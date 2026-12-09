import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, type ReactNode } from 'react';
import { MOTION_TOKENS } from '../config/motion.config';
import { ensureGsapSetup } from './gsap.setup';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, y = MOTION_TOKENS.distances.revealY, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapSetup();
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        gsap.set(el, { opacity: 1, y: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          el,
          { opacity: 0, y },
          {
            opacity: 1,
            y: 0,
            duration: MOTION_TOKENS.durations.slow,
            delay,
            ease: MOTION_TOKENS.eases.smooth,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface RevealGroupProps {
  children: ReactNode;
  selector?: string;
  className?: string;
}

export function RevealGroup({ children, selector = '[data-reveal-item]', className }: RevealGroupProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapSetup();
      const container = containerRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = gsap.utils.toArray<HTMLElement>(selector, container);
        if (items.length === 0) return;

        gsap.set(items, { opacity: 0, y: MOTION_TOKENS.distances.revealY });
        const triggers = ScrollTrigger.batch(items, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: MOTION_TOKENS.durations.slow,
              stagger: MOTION_TOKENS.stagger.grid,
              ease: MOTION_TOKENS.eases.smooth,
              clearProps: 'transform',
            });
          },
        });
        return () => {
          triggers.forEach((t) => t.kill());
        };
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
