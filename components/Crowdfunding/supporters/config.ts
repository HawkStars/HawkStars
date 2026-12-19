import type { WallFilter } from './utils';

/** How long each supporter holds the spotlight. */
export const SPOTLIGHT_MS = 4500;
/** How often a random tile on the wall twinkles. */
export const TWINKLE_MS = 650;
/** Cap on the staggered entrance so a large wall doesn't take ages to settle. */
export const MAX_STAGGER_MS = 900;
export const STAGGER_STEP_MS = 28;

export const FILTERS: {
  value: WallFilter;
  labelKey: 'filterAll' | 'filterEntities' | 'filterPeople';
}[] = [
  { value: 'all', labelKey: 'filterAll' },
  { value: 'entity', labelKey: 'filterEntities' },
  { value: 'person', labelKey: 'filterPeople' },
];

/** Initials tints, all from the campaign palette. Picked by a stable hash of the name. */
export const INITIALS_TINTS = [
  'from-crowdfunding-accent/35 to-crowdfunding-accent-strong/20 text-crowdfunding-accent',
  'from-crowdfunding-glow/25 to-crowdfunding-surface text-white',
  'from-crowdfunding-accent-strong/45 to-crowdfunding-bg text-white',
  'from-white/15 to-crowdfunding-accent/15 text-crowdfunding-accent',
] as const;

/** Hero constellation: where the first few supporters float, in % of the cluster box. */
export const CONSTELLATION = [
  { x: 50, y: 50, size: 104 },
  { x: 16, y: 22, size: 64 },
  { x: 84, y: 18, size: 72 },
  { x: 88, y: 72, size: 60 },
  { x: 58, y: 90, size: 56 },
  { x: 14, y: 78, size: 68 },
  { x: 36, y: 6, size: 48 },
] as const;
