import { MOTION_TOKENS } from '../config/motion.config';
import { useMediaQuery } from './useMediaQuery';

export interface MotionPreferences {
  reducedMotion: boolean;
  finePointer: boolean;
  isDesktop: boolean;
  allowAdvancedMotion: boolean;
}

export function useMotionPreferences(): MotionPreferences {
  const reducedMotion = useMediaQuery(MOTION_TOKENS.media.reducedMotion);
  const finePointer = useMediaQuery(MOTION_TOKENS.media.finePointer);
  const isDesktop = useMediaQuery(MOTION_TOKENS.media.desktop);

  return {
    reducedMotion,
    finePointer,
    isDesktop,
    allowAdvancedMotion: !reducedMotion && finePointer && isDesktop,
  };
}
