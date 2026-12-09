import type { IconType } from 'react-icons';
import {
  LuBrickWall,
  LuDrill,
  LuDroplets,
  LuHammer,
  LuHardHat,
  LuKeyRound,
  LuNut,
  LuPaintBucket,
  LuPaintRoller,
  LuSettings2,
  LuSprout,
  LuWrench,
  LuZap,
} from 'react-icons/lu';

const ICON_MAP: Record<string, IconType> = {
  Hammer: LuHammer,
  Drill: LuDrill,
  Settings2: LuSettings2,
  Nut: LuNut,
  Zap: LuZap,
  Droplets: LuDroplets,
  PaintRoller: LuPaintRoller,
  PaintBucket: LuPaintBucket,
  BrickWall: LuBrickWall,
  HardHat: LuHardHat,
  Sprout: LuSprout,
  KeyRound: LuKeyRound,
};

interface CategoryIconProps {
  iconKey?: string;
  size?: number;
  className?: string;
}

export function CategoryIcon({ iconKey, size = 20, className }: CategoryIconProps) {
  const Icon = (iconKey && ICON_MAP[iconKey]) || LuWrench;
  return <Icon size={size} strokeWidth={1.5} aria-hidden="true" className={className} />;
}
