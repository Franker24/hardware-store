import { animate, stagger } from 'animejs';
import { motion } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { useMotionPreferences } from '../hooks/useMotionPreferences';
import { cn } from '../utils/cn';

/**
 * React Bits-style SpotlightCard con seguimiento suave de puntero
 * sin alterar layout ni contraste.
 */
export function SpotlightCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { allowAdvancedMotion } = useMotionPreferences();
  const cardRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!allowAdvancedMotion || !cardRef.current || !spotRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotRef.current.style.opacity = '1';
    spotRef.current.style.background = `radial-gradient(280px circle at ${x}px ${y}px, rgba(245, 196, 0, 0.14), transparent 70%)`;
  };

  const handleMouseLeave = () => {
    if (spotRef.current) {
      spotRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn('relative overflow-hidden', className)}
    >
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 z-0"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * React Bits-style BlurFade / Kinetic reveal con Framer Motion
 */
export function KineticFade({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { reducedMotion } = useMotionPreferences();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Stagger rápido con Anime.js v4 para grids dinámicos (ej. tabs de destacados)
 */
export function AnimeStaggerGrid({
  children,
  triggerKey,
  className,
}: {
  children: ReactNode;
  triggerKey: string;
  className?: string;
}) {
  const { reducedMotion } = useMotionPreferences();
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !gridRef.current) return;
    const targets = gridRef.current.querySelectorAll('[data-anime-card]');
    if (!targets.length) return;

    animate(targets, {
      opacity: [0.2, 1],
      translateY: [14, 0],
      duration: 420,
      delay: stagger(55),
      ease: 'outExpo',
    });
  }, [triggerKey, reducedMotion]);

  return (
    <div ref={gridRef} className={className}>
      {children}
    </div>
  );
}
