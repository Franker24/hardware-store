import gsap from 'gsap';
import { useEffect, useRef, type ReactNode } from 'react';
import { MOTION_TOKENS } from '../config/motion.config';
import { useMotionPreferences } from '../hooks/useMotionPreferences';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function Magnetic({ children, strength = 0.28, className }: MagneticProps) {
  const { allowAdvancedMotion } = useMotionPreferences();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !allowAdvancedMotion) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * strength;
      const y = (e.clientY - rect.top - rect.height / 2) * strength;
      xTo(x);
      yTo(y);
    };

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: MOTION_TOKENS.eases.magneticReturn,
      });
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      gsap.set(el, { clearProps: 'x,y' });
    };
  }, [allowAdvancedMotion, strength]);

  return (
    <div
      ref={ref}
      data-magnetic={allowAdvancedMotion ? 'true' : undefined}
      className={`inline-block ${className ?? ''}`}
    >
      {children}
    </div>
  );
}
