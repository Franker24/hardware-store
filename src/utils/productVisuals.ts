import { BRAND_CONFIG } from '../config/brand.config';

export interface LibraryImageOption {
  id: string;
  label: string;
  src: string;
  visualType?: string;
}

export const DEMO_IMAGE_LIBRARY: LibraryImageOption[] = [
  {
    id: 'lib-drill',
    label: 'Taladro inalámbrico (Estudio)',
    src: BRAND_CONFIG.images.powerDrill,
  },
  {
    id: 'lib-grinder',
    label: 'Amoladora angular (Estudio)',
    src: BRAND_CONFIG.images.angleGrinder,
  },
  {
    id: 'lib-hand',
    label: 'Set de herramientas manuales (Estudio)',
    src: BRAND_CONFIG.images.handTools,
  },
  {
    id: 'lib-fasteners',
    label: 'Fijaciones, mechas y broncería (Estudio)',
    src: BRAND_CONFIG.images.fastenersKit,
  },
  {
    id: 'lib-kit',
    label: 'Kit de taller completo (Estudio)',
    src: BRAND_CONFIG.images.heroKit,
  },
];

export type TechnicalVisualKind =
  | 'hammer'
  | 'screwdriver'
  | 'pliers'
  | 'wrench'
  | 'saw'
  | 'measure'
  | 'drill'
  | 'grinder'
  | 'rotary'
  | 'sander'
  | 'heatgun'
  | 'bit'
  | 'disc'
  | 'blade'
  | 'sandpaper'
  | 'screw'
  | 'anchor'
  | 'bolt'
  | 'clamp'
  | 'cable'
  | 'outlet'
  | 'breaker'
  | 'lamp'
  | 'pipe'
  | 'elbow'
  | 'valve'
  | 'teflon'
  | 'paint'
  | 'roller'
  | 'brush'
  | 'spatula'
  | 'epoxy'
  | 'silicone'
  | 'foam'
  | 'trowel'
  | 'bucket'
  | 'shovel'
  | 'wheelbarrow'
  | 'gloves'
  | 'goggles'
  | 'helmet'
  | 'earmuffs'
  | 'pruner'
  | 'hose'
  | 'rake'
  | 'padlock'
  | 'lock'
  | 'hinge'
  | 'handle';
