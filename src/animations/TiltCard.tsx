import gsap from 'gsap';
import { useEffect, useRef, type ReactNode } from 'react';
import { MOTION_TOKENS } from '../config/motion.config';
import { useMotionPreferences } from '../hooks/useMotionPreferences';
import { cn } from '../utils/cn';

interface TiltCardProps {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
}

export function TiltCard({ children, maxTilt = 9, className }: TiltCardProps) {
  const { allowAdvancedMotion } = useMotionPreferences();
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    const glare = glareRef.current;
    if (!el || !allowAdvancedMotion) return;

    gsap.set(el, { transformPerspective: 800 });
    const rxTo = gsap.quickTo(el, 'rotateX', { duration: 0.35, ease: 'power2.out' });
    const ryTo = gsap.quickTo(el, 'rotateY', { duration: 0.35, ease: 'power2.out' });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      ryTo((x - 0.5) * maxTilt * 2);
      rxTo((0.5 - y) * maxTilt * 2);

      if (glare) {
        glare.style.opacity = '1';
        glare.style.background = `radial-gradient(360px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.65), transparent 60%)`;
      }
    };

    const onLeave = () => {
      gsap.to(el, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.65,
        ease: MOTION_TOKENS.eases.magneticReturn,
      });
      if (glare) glare.style.opacity = '0';
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [allowAdvancedMotion, maxTilt]);

  return (
    <div
      ref={cardRef}
      className={cn('relative will-change-transform', className)}
    >
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 z-10"
      />
      {children}
    </div>
  );
}
