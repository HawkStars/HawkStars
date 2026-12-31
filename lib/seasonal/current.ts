import { cacheLife } from 'next/cache';
import { getSeasonKey } from './calendar';
import { SEASON_IMAGES, type SeasonBrand } from './images';

/**
 * Today's seasonal logo and loading scene, or `null` on an ordinary day.
 *
 * The clock is read inside `'use cache'` so the layouts that call this stay prerenderable
 * (same reason as `currentTimeBucket`). The short lifetime is what switches the theme
 * over after midnight without a deploy; a page nobody has visited for an hour is
 * regenerated before it is served, so it never shows yesterday's theme.
 *
 * Server-only: client components read the result from `useMainAppContext().season`.
 */
export const getCurrentSeason = async (): Promise<SeasonBrand | null> => {
  'use cache';
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });

  const key = getSeasonKey(new Date());
  return key && { key, ...SEASON_IMAGES[key] };
};
