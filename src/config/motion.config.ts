export const MOTION_TOKENS = {
  durations: {
    fast: 0.15,
    base: 0.3,
    slow: 0.6,
    reveal: 0.95,
  },
  eases: {
    enter: 'expo.out',
    exit: 'power2.in',
    magneticReturn: 'elastic.out(1, 0.5)',
    smooth: 'power3.out',
  },
  distances: {
    revealY: 28,
    parallaxDesktop: 36,
    parallaxTablet: 12,
  },
  stagger: {
    base: 0.08,
    grid: 0.06,
  },
  media: {
    reducedMotion: '(prefers-reduced-motion: reduce)',
    finePointer: '(hover: hover) and (pointer: fine)',
    desktop: '(min-width: 1024px)',
  },
} as const;
