import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FaBolt, FaShieldHalved, FaTruckFast } from 'react-icons/fa6';
import { LuArrowRight, LuChevronLeft, LuChevronRight, LuPause, LuPlay, LuTag } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { ensureGsapSetup } from '../../animations/gsap.setup';
import { BRAND_CONFIG } from '../../config/brand.config';
import { MOTION_TOKENS } from '../../config/motion.config';
import { isPromotionActive } from '../../domain/pricing';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import { useStorePaths } from '../../hooks/useStorePaths';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { cn } from '../../utils/cn';
import { formatDateShort } from '../../utils/format';

interface CampaignSlide {
  id: string;
  tag: string;
  campaignName: string;
  accentNote: string;
  backdropSrc: string;
  backdropAlt: string;
  discountBadge?: string;
}

const SLIDE_INTERVAL_MS = 6500;

export function HeroPromo() {
  const paths = useStorePaths();
  const categories = useCatalogStore((s) => s.categories);
  const promotions = useCatalogStore((s) => s.promotions);
  const settings = useSettingsStore((s) => s.settings);
  const { reducedMotion } = useMotionPreferences();

  const heroRef = useRef<HTMLElement>(null);
  const mediaStageRef = useRef<HTMLDivElement>(null);
  const slideImgRefs = useRef<Array<HTMLImageElement | null>>([]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const activePromos = useMemo(() => promotions.filter((p) => isPromotionActive(p)), [promotions]);
  const bestPromo = activePromos[0];

  const slides: CampaignSlide[] = useMemo(
    () => [
      {
        id: 'campaign-power',
        tag: 'Campaña 01 · Potencia y obra',
        campaignName: bestPromo
          ? `${bestPromo.title} · Hasta ${formatDateShort(bestPromo.endAt)}`
          : 'Línea inalámbrica 20V & rotomartillos',
        accentNote: bestPromo
          ? `Hasta ${bestPromo.discountPercent}% OFF`
          : 'Stock permanente en local',
        backdropSrc: BRAND_CONFIG.images.heroTools,
        backdropAlt: 'Rotomartillos y taladros industriales de alto rendimiento en taller',
        discountBadge: bestPromo ? `${bestPromo.discountPercent}% OFF` : undefined,
      },
      {
        id: 'campaign-store',
        tag: 'Campaña 02 · Abastecimiento total',
        campaignName: '12 rubros de ferretería y construcción',
        accentNote: settings?.payment.installments?.count
          ? `${settings.payment.installments.count} cuotas sin interés`
          : 'Precios vigentes en tienda',
        backdropSrc: BRAND_CONFIG.images.heroStore,
        backdropAlt: 'Salón comercial de ferretería abastecido con herramientas y fijaciones',
        discountBadge: settings?.payment.transferDiscountPercent
          ? `${settings.payment.transferDiscountPercent}% OFF Transf.`
          : undefined,
      },
      {
        id: 'campaign-workshop',
        tag: 'Campaña 03 · Taller y precisión',
        campaignName: 'Herramientas manuales, fijaciones y seguridad',
        accentNote: 'Presupuesto ordenado por WhatsApp',
        backdropSrc: BRAND_CONFIG.images.heroWorkshopWall,
        backdropAlt: 'Herramientas manuales de taller organizadas en pared de trabajo',
      },
    ],
    [bestPromo, settings?.payment]
  );

  const currentSlide = slides[slideIdx] ?? slides[0];

  // 1. GSAP Clip Mask Reveal sobre el titular principal + ScrollTrigger subtle zoom en el fondo
  useGSAP(
    () => {
      ensureGsapSetup();
      const root = heroRef.current;
      const stage = mediaStageRef.current;
      if (!root) return;

      const clipLines = gsap.utils.toArray<HTMLElement>('[data-hero-clip]', root);
      const introItems = gsap.utils.toArray<HTMLElement>('[data-hero-fade]', root);

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        gsap.set(clipLines, {
          clipPath: 'inset(0% 0% 0% 0%)',
          yPercent: 0,
          opacity: 1,
        });
        gsap.set(introItems, { opacity: 1, y: 0 });
        if (stage) gsap.set(stage, { scale: 1, yPercent: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power4.out' },
          scrollTrigger: {
            trigger: root,
            start: 'top 90%',
            once: true,
          },
        });

        tl.fromTo(
          clipLines,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            yPercent: 28,
            opacity: 0,
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            yPercent: 0,
            opacity: 1,
            duration: 0.95,
            stagger: 0.14,
            clearProps: 'clipPath,transform',
          }
        ).fromTo(
          introItems,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, clearProps: 'transform' },
          '-=0.52'
        );

        if (stage) {
          gsap.fromTo(
            stage,
            { scale: 1, yPercent: 0 },
            {
              scale: 1.07,
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  // 2. GSAP Slider: zoom sutil sobre la imagen activa + clip mask en etiqueta de campaña
  useGSAP(
    () => {
      ensureGsapSetup();
      const root = heroRef.current;
      if (!root) return;

      const activeImg = slideImgRefs.current[slideIdx];
      const slideClips = gsap.utils.toArray<HTMLElement>('[data-slide-clip]', root);

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        slideImgRefs.current.forEach((img) => {
          if (img) gsap.set(img, { scale: 1 });
        });
        gsap.set(slideClips, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (activeImg) {
          gsap.fromTo(
            activeImg,
            { scale: 1.0 },
            {
              scale: 1.08,
              duration: SLIDE_INTERVAL_MS / 1000 + 0.8,
              ease: 'power1.out',
            }
          );
        }

        if (slideClips.length > 0) {
          gsap.fromTo(
            slideClips,
            { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.4 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              duration: 0.65,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'clipPath',
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [slideIdx] }
  );

  useEffect(() => {
    if (reducedMotion || paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((i) => (i + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, slides.length]);

  const prevSlide = () => setSlideIdx((i) => (i - 1 + slides.length) % slides.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % slides.length);

  const quickCategories = useMemo(
    () => categories.filter((c) => c.active).slice(0, 5),
    [categories]
  );

  return (
    <section
      ref={heroRef}
      aria-label="Campaña principal de ferretería"
      className="relative w-full min-h-[82svh] sm:min-h-[calc(100svh-104px)] bg-[#111111] text-[#FFFFFF] overflow-hidden border-b-4 border-[#FFC900] flex flex-col justify-between"
    >
      {/* Escenario Full-Screen de 3 imágenes con zoom sutil GSAP + ScrollTrigger */}
      <div
        ref={mediaStageRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full will-change-transform"
      >
        {slides.map((slide, idx) => {
          const isActive = idx === slideIdx;
          return (
            <div
              key={slide.id}
              className={cn(
                'absolute inset-0 w-full h-full transition-opacity duration-700 ease-out',
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
              )}
            >
              <img
                ref={(el) => {
                  slideImgRefs.current[idx] = el;
                }}
                src={slide.backdropSrc}
                alt={slide.backdropAlt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center will-change-transform"
              />
            </div>
          );
        })}

        {/* Scrim direccional de alto contraste sobre la fotografía a pantalla completa */}
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#111111]/92 via-[#111111]/72 to-[#111111]/35" />
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#111111]/90 via-transparent to-[#111111]/45" />
      </div>

      {/* Contenido comercial sobre el slider full-screen */}
      <div className="relative z-30 mx-auto w-full max-w-[1400px] flex-1 px-4 sm:px-8 lg:px-12 pt-8 pb-6 sm:pt-14 sm:pb-9 flex flex-col justify-between gap-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 my-auto">
          {/* Izquierda: Titular principal con Clip Mask + CTAs */}
          <div className="max-w-3xl space-y-5 sm:space-y-6">
            <div data-hero-fade className="flex flex-wrap items-center gap-2.5">
              <span
                data-slide-clip
                className="inline-flex items-center gap-2 bg-[#FFC900] text-[#111111] font-mono text-[11px] font-black uppercase tracking-[0.16em] px-3 py-1.5 rounded-sm"
              >
                <FaBolt size={11} aria-hidden="true" />
                <span>{currentSlide.tag}</span>
              </span>
              {currentSlide.discountBadge && (
                <span
                  data-slide-clip
                  className="inline-flex items-center gap-1.5 bg-[#FFFFFF] text-[#111111] font-mono text-xs font-extrabold uppercase px-3 py-1.5 rounded-sm"
                >
                  <LuTag size={13} aria-hidden="true" />
                  <span>{currentSlide.discountBadge}</span>
                </span>
              )}
            </div>

            {/* Titular principal con GSAP Clip Mask Reveal */}
            <h1 className="font-display font-black tracking-[-0.035em] leading-[0.95] text-[clamp(2.25rem,8vw,5.4rem)] uppercase text-[#FFFFFF]">
              <span className="block pb-1">
                <span data-hero-clip className="block">
                  TODO PARA CONSTRUIR.
                </span>
              </span>
              <span className="block pt-1">
                <span
                  data-hero-clip
                  className="inline-block bg-[#FFC900] text-[#111111] px-2.5 sm:px-4 py-1 -mx-1"
                >
                  TODO PARA CRECER.
                </span>
              </span>
            </h1>

            <p
              data-hero-fade
              className="text-sm sm:text-xl text-[#E4E4E7] max-w-2xl leading-relaxed font-medium"
            >
              Las herramientas, materiales y soluciones que necesitás para cada proyecto.
            </p>

            {/* Línea dinámica de la campaña activa */}
            <div
              data-hero-fade
              className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#FFFFFF] border-y border-white/20 py-2.5 max-w-xl"
            >
              <span data-slide-clip className="font-bold uppercase text-[#FFC900]">
                {currentSlide.campaignName}
              </span>
              <span aria-hidden="true" className="text-white/40">
                /
              </span>
              <span data-slide-clip className="text-[#D4D4D8]">
                {currentSlide.accentNote}
              </span>
            </div>

            {/* CTAs principales */}
            <div data-hero-fade className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1">
              <Link
                to={paths.products}
                className="group inline-flex items-center justify-center gap-2.5 h-12 sm:h-13 px-6 sm:px-8 rounded-md bg-[#FFC900] text-[#111111] text-sm font-black uppercase tracking-wide hover:bg-[#FFFFFF] transition-colors shadow-xl whitespace-nowrap shrink-0"
              >
                <span>EXPLORAR PRODUCTOS</span>
                <LuArrowRight
                  size={17}
                  strokeWidth={2.5}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <Link
                to={paths.offers}
                className="inline-flex items-center justify-center gap-2 h-12 sm:h-13 px-6 sm:px-7 rounded-md bg-[#111111]/75 backdrop-blur-xs text-[#FFFFFF] text-sm font-bold uppercase tracking-wide border-2 border-[#FFFFFF]/80 hover:bg-[#FFFFFF] hover:text-[#111111] hover:border-[#FFFFFF] transition-colors whitespace-nowrap shrink-0"
              >
                <span>VER OFERTAS</span>
              </Link>
            </div>

            {/* Garantías de mostrador compactas */}
            <div
              data-hero-fade
              className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#D4D4D8] font-medium"
            >
              <span className="inline-flex items-center gap-1.5">
                <FaTruckFast size={14} className="text-[#FFC900]" aria-hidden="true" />
                <span>Envíos por Andreani y 24hs CABA/GBA</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FaShieldHalved size={14} className="text-[#FFC900]" aria-hidden="true" />
                <span>Stock real y asesoramiento directo</span>
              </span>
            </div>
          </div>

          {/* Controles limpios de navegación del slider full-screen */}
          <div className="flex items-center gap-2 self-start lg:self-end bg-[#111111]/80 backdrop-blur-xs border border-white/15 px-2.5 py-2 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Reanudar slider' : 'Pausar slider'}
              className="w-9 h-9 rounded-md bg-white/10 text-[#FFFFFF] inline-flex items-center justify-center hover:bg-[#FFC900] hover:text-[#111111] transition-colors cursor-pointer"
            >
              {paused ? <LuPlay size={14} /> : <LuPause size={14} />}
            </button>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Imagen anterior"
              className="w-9 h-9 rounded-md bg-white/10 text-[#FFFFFF] inline-flex items-center justify-center hover:bg-[#FFC900] hover:text-[#111111] transition-colors cursor-pointer"
            >
              <LuChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Siguiente imagen"
              className="w-9 h-9 rounded-md bg-[#FFC900] text-[#111111] inline-flex items-center justify-center hover:bg-[#FFFFFF] transition-colors cursor-pointer"
            >
              <LuChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Barra inferior de selector de las 3 imágenes + accesos por rubro */}
        <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Mostrar imagen ${idx + 1}: ${s.tag}`}
                className={cn(
                  'group flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all cursor-pointer min-h-[36px]',
                  idx === slideIdx
                    ? 'bg-[#FFC900] text-[#111111] border-[#FFC900] font-black'
                    : 'bg-[#111111]/65 text-[#FFFFFF]/80 border-white/20 hover:border-[#FFC900]'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    idx === slideIdx ? 'w-4 bg-[#111111]' : 'w-1.5 bg-white/50'
                  )}
                />
                <span className="text-xs font-bold whitespace-nowrap">
                  {idx === 0 ? 'Potencia' : idx === 1 ? 'Local' : 'Taller'}
                </span>
              </button>
            ))}
          </div>

          {quickCategories.length > 0 && (
            <div className="hidden sm:flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#D4D4D8] hidden md:inline">
                Rubros clave:
              </span>
              {quickCategories.map((c) => (
                <Link
                  key={c.id}
                  to={paths.category(c.slug)}
                  className="font-semibold text-[#FFFFFF] hover:bg-[#FFC900] hover:text-[#111111] px-2 py-0.5 rounded-sm transition-colors whitespace-nowrap"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
