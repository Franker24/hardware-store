import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef, type ReactNode } from 'react';
import { MOTION_TOKENS } from '../config/motion.config';
import { cn } from '../utils/cn';
import { ensureGsapSetup } from './gsap.setup';

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * Contador numérico animado con GSAP ScrollTrigger únicamente para cifras reales configuradas.
 */
export function AnimatedCounter({ value, prefix = '', suffix = '', className }: AnimatedCounterProps) {
  const numRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      ensureGsapSetup();
      const el = numRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        el.textContent = `${prefix}${value}${suffix}`;
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: value,
          duration: 1.25,
          ease: 'power3.out',
          snap: { val: 1 },
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(proxy.val)}${suffix}`;
          },
        });
      });

      return () => mm.revert();
    },
    { dependencies: [value, prefix, suffix] }
  );

  return (
    <span ref={numRef} className={cn('tabular-nums', className)}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

interface ScrubTextFillProps {
  text: string;
  highlightWords?: string[];
  className?: string;
}

/**
 * Relleno progresivo de texto por palabras al hacer scroll mediante GSAP ScrollTrigger (scrub).
 */
export function ScrubTextFill({ text, highlightWords = [], className }: ScrubTextFillProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const words = text.split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  useGSAP(
    () => {
      ensureGsapSetup();
      const container = containerRef.current;
      if (!container) return;

      const targets = gsap.utils.toArray<HTMLElement>('[data-scrub-word]', container);
      if (targets.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        gsap.set(targets, { opacity: 1 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          targets,
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top 82%',
              end: 'bottom 48%',
              scrub: 0.6,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [text] }
  );

  return (
    <div ref={containerRef} className={className}>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,;:!?]/g, '').toLowerCase();
        const isHighlighted = highlightSet.has(clean);
        return (
          <span
            key={`${word}-${idx}`}
            data-scrub-word
            className={cn(
              'inline-block mr-[0.28em] transition-colors',
              isHighlighted ? 'bg-[#FFC900] text-[#111111] px-2 rounded-sm' : ''
            )}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}

interface ExpandingCtaWrapperProps {
  children: ReactNode;
  className?: string;
}

/**
 * Contenedor que se expande progresivamente en escala al entrar en viewport (GSAP Scrub).
 */
export function ExpandingCtaWrapper({ children, className }: ExpandingCtaWrapperProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapSetup();
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        gsap.set(inner, { scale: 1, borderRadius: '16px' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          inner,
          { scale: 0.91, borderRadius: '28px' },
          {
            scale: 1,
            borderRadius: '16px',
            ease: 'none',
            scrollTrigger: {
              trigger: outer,
              start: 'top 90%',
              end: 'center 55%',
              scrub: 0.7,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: outerRef }
  );

  return (
    <div ref={outerRef} className="w-full">
      <div ref={innerRef} className={cn('will-change-transform origin-center', className)}>
        {children}
      </div>
    </div>
  );
}
