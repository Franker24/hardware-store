import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, type ReactNode } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { useMotionPreferences } from '../hooks/useMotionPreferences';
import { useSmoothScroll } from './SmoothScrollProvider';
import { ensureGsapSetup } from './gsap.setup';

export interface StickyStepItem {
  number: string;
  title: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  tag?: string;
}

interface StickyStepsProps {
  eyebrow: string;
  title: ReactNode;
  steps: StickyStepItem[];
  cta?: ReactNode;
}

export function StickySteps({ eyebrow, title, steps, cta }: StickyStepsProps) {
  const { reducedMotion } = useMotionPreferences();
  const { scrollTo } = useSmoothScroll();

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  // Recalcular ScrollTrigger si secciones superiores (ej. Ofertas/Marcas) cambian altura tras hidratar
  useEffect(() => {
    if (reducedMotion || typeof ResizeObserver === 'undefined') return;
    const parent = sectionRef.current?.parentElement;
    if (!parent) return;

    let rafId = 0;
    const observer = new ResizeObserver(() => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });
    observer.observe(parent);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [reducedMotion]);

  useGSAP(
    () => {
      ensureGsapSetup();
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track || reducedMotion) return;

      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
            }
          },
        },
      });

      triggerRef.current = tween.scrollTrigger ?? null;

      return () => {
        triggerRef.current = null;
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion, steps.length] }
  );

  const jumpToStep = (index: number) => {
    const st = triggerRef.current;
    if (!st) return;
    const ratio = steps.length <= 1 ? 0 : index / (steps.length - 1);
    const targetY = st.start + ratio * (st.end - st.start);
    scrollTo(targetY);
  };

  if (reducedMotion) {
    return (
      <section className="bg-ink text-paper py-16 md:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <p className="text-label-mono text-accent mb-3">{eyebrow}</p>
          <h2 className="text-display-l max-w-2xl mb-12 text-white">{title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div
                key={s.number}
                className="relative rounded-2xl overflow-hidden border border-white/15 bg-ink min-h-[380px] flex items-end p-6"
              >
                {s.imageSrc && (
                  <img
                    src={s.imageSrc}
                    alt={s.imageAlt ?? s.title}
                    className="absolute inset-0 w-full h-full object-cover brightness-[0.6]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/50 to-transparent"
                />
                <div className="relative z-10 space-y-2.5">
                  <span className="inline-block font-mono text-xs uppercase tracking-widest bg-[#FFC900] text-ink font-bold px-2.5 py-1 rounded">
                    Paso {s.number}
                    {s.tag ? ` / ${s.tag}` : ''}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white">{s.title}</h3>
                  <p className="text-sm text-zinc-200 leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </div>
          {cta && <div className="mt-10">{cta}</div>}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="como-pedir-presupuesto"
      aria-label={eyebrow}
      style={{ height: `${Math.max(1, steps.length) * 100}svh` }}
      className="relative w-full bg-ink text-white"
    >
      {/* Viewport fijo (sticky) sin reparenting en el DOM para evitar conflictos con React */}
      <div className="sticky top-0 h-[100svh] min-h-[540px] w-full overflow-hidden">
        {/* Cabecera superior fija dentro del viewport horizontal */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-4 sm:px-[8%] pt-6 sm:pt-12 pb-8 sm:pb-10 bg-gradient-to-b from-ink/90 via-ink/55 to-transparent">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.18em] text-accent font-bold">
              {eyebrow}
            </p>
            <h2 className="font-display text-xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight leading-[1.06] text-white mt-1.5 sm:mt-2">
              {title}
            </h2>
          </div>
        </div>

        {/* Pista horizontal GSAP Full-Bleed (100vw x 100vh sin márgenes) */}
        <div ref={trackRef} className="flex h-full w-max will-change-transform">
          {steps.map((step, idx) => (
            <article
              key={step.number}
              className="group relative w-screen h-full shrink-0 overflow-hidden flex items-end px-4 sm:px-[8%] pb-12 sm:pb-20 pt-28 sm:pt-36"
            >
              {step.imageSrc && (
                <img
                  src={step.imageSrc}
                  alt={step.imageAlt ?? step.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover z-0 brightness-[0.62] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              )}

              {/* Scrim de alto contraste para tipografía blanca/amarilla */}
              <div
                aria-hidden="true"
                className="absolute inset-0 z-[1] bg-gradient-to-t from-ink via-ink/45 to-ink/35"
              />

              {/* Marca numérica editorial de fondo */}
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute right-4 sm:right-[8%] bottom-16 sm:bottom-20 z-[1] font-display font-black text-[5.5rem] sm:text-[11rem] leading-none text-white/[0.07] tabular-nums"
              >
                {step.number}
              </span>

              {/* Contenido principal del panel */}
              <div className="relative z-10 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
                <div className="max-w-[660px]">
                  <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] bg-[#FFC900] text-ink font-bold px-3 py-1 rounded">
                    Paso {step.number}
                    {step.tag ? ` / ${step.tag}` : ''}
                  </span>

                  <h3 className="font-display font-black text-[clamp(1.85rem,6.5vw,4.35rem)] leading-[1.03] tracking-tight text-white mt-3 sm:mt-4">
                    {step.title}
                  </h3>

                  <p className="text-sm sm:text-lg text-zinc-200 mt-3 sm:mt-4 leading-relaxed max-w-xl">
                    {step.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
                  {cta && <div>{cta}</div>}
                  {idx < steps.length - 1 && (
                    <button
                      type="button"
                      onClick={() => jumpToStep(idx + 1)}
                      className="inline-flex items-center gap-2 h-11 sm:h-12 px-4 sm:px-5 rounded-full border border-white/25 bg-ink/70 backdrop-blur-sm text-white text-xs font-mono uppercase tracking-wider hover:border-accent hover:text-accent transition-colors cursor-pointer"
                    >
                      <span>Siguiente paso</span>
                      <LuArrowRight size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Barra inferior de progreso horizontal sincronizada con ScrollTrigger */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1.5 bg-white/15"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-accent transition-transform duration-75"
            style={{ transform: 'scaleX(0.05)' }}
          />
        </div>
      </div>
    </section>
  );
}
