import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import { MOTION_TOKENS } from '../config/motion.config';
import { ensureGsapSetup } from './gsap.setup';

interface RevealLinesProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: 'h1' | 'h2' | 'p';
  tabIndex?: number;
}

export function RevealLines({
  lines,
  className,
  lineClassName,
  as: Tag = 'h1',
  tabIndex,
}: RevealLinesProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      ensureGsapSetup();
      const el = containerRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const spans = gsap.utils.toArray<HTMLElement>('[data-line-inner]', el);
        if (spans.length === 0) return;
        gsap.fromTo(
          spans,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: MOTION_TOKENS.durations.reveal,
            stagger: 0.12,
            ease: MOTION_TOKENS.eases.enter,
            delay: 0.1,
            clearProps: 'transform',
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <Tag ref={containerRef} tabIndex={tabIndex} className={className}>
      {lines.map((line, idx) => (
        <span key={idx} className="block overflow-hidden">
          <span data-line-inner className={`inline-block ${lineClassName ?? ''}`}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
