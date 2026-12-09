import { useEffect, useRef, useState } from 'react';

interface UseHideOnScrollOptions {
  disabled?: boolean;
  threshold?: number;
  floatingThreshold?: number;
}

export function useHideOnScroll({
  disabled = false,
  threshold = 90,
  floatingThreshold = 340,
}: UseHideOnScrollOptions = {}) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const lastYRef = useRef(0);
  const focusWithinRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setPastHero(y > floatingThreshold);

      if (disabled || focusWithinRef.current || y <= threshold) {
        setHidden(false);
        lastYRef.current = y;
        return;
      }

      const delta = y - lastYRef.current;
      if (delta > 6) {
        setHidden(true);
        lastYRef.current = y;
      } else if (delta < -4) {
        setHidden(false);
        lastYRef.current = y;
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [disabled, threshold, floatingThreshold]);

  const onFocusCapture = () => {
    focusWithinRef.current = true;
    setHidden(false);
  };

  const onBlurCapture = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      focusWithinRef.current = false;
    }
  };

  return {
    hidden: disabled ? false : hidden,
    scrolled,
    pastHero,
    headerFocusProps: {
      onFocusCapture,
      onBlurCapture,
    },
  };
}
