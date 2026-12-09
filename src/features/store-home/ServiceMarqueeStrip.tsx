import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useMemo, useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import { FaCreditCard, FaTruckFast, FaWhatsapp } from 'react-icons/fa6';
import { ensureGsapSetup } from '../../animations/gsap.setup';
import { MOTION_TOKENS } from '../../config/motion.config';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import { buildWhatsAppUrl } from '../../services/whatsapp';
import { useSettingsStore } from '../../stores/settingsStore';
import { cn } from '../../utils/cn';

interface MarqueeServiceItem {
  id: string;
  title: string;
  description: string;
  icon: typeof FaTruckFast;
  href?: string;
}

export function ServiceMarqueeStrip() {
  const { reducedMotion } = useMotionPreferences();
  const settings = useSettingsStore((s) => s.settings);

  const rootRef = useRef<HTMLElement>(null);
  const topTrackRef = useRef<HTMLDivElement>(null);
  const bottomTrackRef = useRef<HTMLDivElement>(null);
  const topTweenRef = useRef<gsap.core.Tween | null>(null);
  const bottomTweenRef = useRef<gsap.core.Tween | null>(null);

  const dragStateRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    lastX: 0,
    moved: false,
  });

  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const waHref = buildWhatsAppUrl(
    settings?.whatsapp,
    `Hola ${settings?.displayName ?? 'Ferretería PUNTO FIRME'}, tengo una consulta online sobre envíos, pagos o productos.`
  );

  const transferPercent = settings?.payment.transferDiscountPercent;
  const installmentsCount = settings?.payment.installments?.count;

  const items: MarqueeServiceItem[] = useMemo(
    () => [
      {
        id: 'ship',
        icon: FaTruckFast,
        title: 'Envíos a todo el país',
        description: 'Envíos Express en 24hs a CABA y GBA · Por Andreani a todo el país.',
      },
      {
        id: 'pay',
        icon: FaCreditCard,
        title: 'Todos los medios de pago',
        description: [
          'Débito, crédito, efectivo y transferencia',
          transferPercent ? `${transferPercent}% OFF transf.` : null,
          installmentsCount ? `${installmentsCount} cuotas sin interés` : null,
        ]
          .filter(Boolean)
          .join(' · '),
      },
      {
        id: 'wa',
        icon: FaWhatsapp,
        title: 'Consultas Online',
        description: 'Respondemos todas tus consultas por WhatsApp. ¡Escribinos!',
        href: waHref,
      },
    ],
    [installmentsCount, transferPercent, waHref]
  );

  const tickerPhrases = useMemo(
    () => [
      'ENVÍOS EXPRESS 24HS CABA Y GBA',
      'DESPACHOS POR ANDREANI A TODO EL PAÍS',
      'TODAS LAS TARJETAS DE DÉBITO Y CRÉDITO',
      'ATENCIÓN DIRECTA POR WHATSAPP',
      'PRESUPUESTOS ORDENADOS EN UN CLIC',
      'RETIRO EN MOSTRADOR COMERCIAL',
    ],
    []
  );

  useGSAP(
    () => {
      ensureGsapSetup();
      const topTrack = topTrackRef.current;
      const bottomTrack = bottomTrackRef.current;
      if (!topTrack || !bottomTrack) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_TOKENS.media.reducedMotion, () => {
        gsap.set([topTrack, bottomTrack], { xPercent: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        topTweenRef.current = gsap.fromTo(
          topTrack,
          { xPercent: 0 },
          {
            xPercent: -50,
            duration: 30,
            ease: 'none',
            repeat: -1,
          }
        );

        bottomTweenRef.current = gsap.fromTo(
          bottomTrack,
          { xPercent: -50 },
          {
            xPercent: 0,
            duration: 26,
            ease: 'none',
            repeat: -1,
          }
        );
      });

      return () => {
        topTweenRef.current?.kill();
        bottomTweenRef.current?.kill();
        topTweenRef.current = null;
        bottomTweenRef.current = null;
        mm.revert();
      };
    },
    { scope: rootRef }
  );

  const scrubByDelta = (deltaX: number) => {
    const wrapProgress = gsap.utils.wrap(0, 1);

    const topTrack = topTrackRef.current;
    const topTween = topTweenRef.current;
    if (topTrack && topTween) {
      const halfWidth = Math.max(1, topTrack.scrollWidth / 2);
      const next = wrapProgress(topTween.progress() - deltaX / halfWidth);
      topTween.progress(next);
    }

    const bottomTrack = bottomTrackRef.current;
    const bottomTween = bottomTweenRef.current;
    if (bottomTrack && bottomTween) {
      const halfWidth = Math.max(1, bottomTrack.scrollWidth / 2);
      const next = wrapProgress(bottomTween.progress() + deltaX / halfWidth);
      bottomTween.progress(next);
    }
  };

  const handlePause = () => {
    setIsHovered(true);
    topTweenRef.current?.pause();
    bottomTweenRef.current?.pause();
  };

  const handleResume = () => {
    setIsHovered(false);
    if (!dragStateRef.current.active) {
      topTweenRef.current?.resume();
      bottomTweenRef.current?.resume();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    handlePause();
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      moved: false,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    const deltaX = e.clientX - state.lastX;
    if (Math.abs(e.clientX - state.startX) > 6) {
      state.moved = true;
    }
    state.lastX = e.clientX;
    scrubByDelta(deltaX);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLElement>) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    state.active = false;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(state.pointerId)) {
        e.currentTarget.releasePointerCapture(state.pointerId);
      }
    } catch {
      // Ignore
    }
    if (!isHovered) {
      topTweenRef.current?.resume();
      bottomTweenRef.current?.resume();
    }
  };

  const handleWheel = (e: WheelEvent<HTMLElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (delta === 0) return;
    e.preventDefault();
    scrubByDelta(-delta);
  };

  const renderItem = (item: MarqueeServiceItem, keyPrefix: string) => {
    const Icon = item.icon;
    const content = (
      <div className="flex items-center gap-3.5 sm:gap-4 px-5 sm:px-9 py-3.5 sm:py-4 shrink-0 border-r border-white/15 transition-colors hover:bg-white/[0.06]">
        <div
          className={cn(
            'w-9 h-9 sm:w-10 sm:h-10 rounded-md flex items-center justify-center shrink-0',
            item.id === 'wa' ? 'bg-[#16A34A] text-[#FFFFFF]' : 'bg-[#FFC900] text-[#111111]'
          )}
        >
          <Icon size={17} aria-hidden="true" />
        </div>
        <div className="max-w-[260px] sm:max-w-sm">
          <p className="font-display text-xs sm:text-sm font-bold uppercase tracking-wide text-[#FFFFFF] leading-tight">
            {item.title}
          </p>
          <p className="text-[11px] sm:text-xs text-[#D4D4D8] mt-0.5 leading-snug">
            {item.description}
          </p>
        </div>
      </div>
    );

    if (item.href) {
      return (
        <a
          key={`${keyPrefix}-${item.id}`}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
          onClick={(e) => {
            if (dragStateRef.current.moved) {
              e.preventDefault();
              dragStateRef.current.moved = false;
            }
          }}
          className="hover:bg-white/10 transition-colors shrink-0"
        >
          {content}
        </a>
      );
    }

    return (
      <div key={`${keyPrefix}-${item.id}`} className="shrink-0">
        {content}
      </div>
    );
  };

  if (reducedMotion) {
    return (
      <section
        aria-label="Cinta informativa de envíos, pagos y atención por WhatsApp"
        className="border-b-4 border-[#111111] bg-[#111111] text-[#FFFFFF]"
      >
        <div className="mx-auto max-w-[1400px] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/15">
          {items.map((item) => renderItem(item, 'static'))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={rootRef}
      aria-label="Cinta informativa interactiva de envíos, medios de pago y consultas por WhatsApp"
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
      onFocusCapture={handlePause}
      onBlurCapture={handleResume}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onWheel={handleWheel}
      className={cn(
        'relative w-full overflow-hidden select-none border-b-2 border-[#111111] touch-pan-y',
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      )}
    >
      {/* Fila 1 (Negro #111111): Cinta informativa comercial hacia la izquierda + arrastre libre */}
      <div className="w-full overflow-hidden bg-[#111111] text-[#FFFFFF] border-b border-white/15">
        <div ref={topTrackRef} className="flex w-max items-stretch will-change-transform">
          <div className="flex items-stretch">
            {items.map((item) => renderItem(item, 'a'))}
            {items.map((item) => renderItem(item, 'b'))}
          </div>
          <div className="flex items-stretch" aria-hidden="true">
            {items.map((item) => renderItem(item, 'c'))}
            {items.map((item) => renderItem(item, 'd'))}
          </div>
        </div>
      </div>

      {/* Fila 2 (Amarillo #FFC900): Cinta tipográfica opuesta hacia la derecha */}
      <div className="w-full overflow-hidden bg-[#FFC900] text-[#111111] py-2 sm:py-2.5">
        <div ref={bottomTrackRef} className="flex w-max items-center will-change-transform">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1}
              className="flex items-center gap-6 px-3 shrink-0"
            >
              {tickerPhrases.map((phrase, idx) => (
                <span
                  key={`${dupIdx}-${idx}`}
                  className="inline-flex items-center gap-6 font-mono text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.16em] whitespace-nowrap"
                >
                  <span>{phrase}</span>
                  <span aria-hidden="true" className="w-1.5 h-1.5 bg-[#111111] rotate-45 inline-block" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
