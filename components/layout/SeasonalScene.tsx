import type { ReactNode } from 'react';
import { ImageMedia } from '@/payload/components/Media';
import { cn } from '@/lib/utils';
import type { SeasonBrand } from '@/lib/seasonal/images';

type SeasonalSceneProps = {
  season: SeasonBrand;
  className?: string;
  /** The site's regular logo, for visitors who prefer reduced motion. */
  children: ReactNode;
};

/** How long a seasonal scene plays. Shorter than its 6-second loop, so visitors don't wait that long. */
export const SEASONAL_SCENE_MS = 4200;

/**
 * The season's animated loading scene. An SVG in an `<img>` can't be paused from the
 * page, and frozen mid-story some scenes don't show the logo at all — so visitors who
 * prefer reduced motion get the regular logo instead, as on an ordinary day.
 */
export const SeasonalScene = ({ season, className, children }: SeasonalSceneProps) => (
  <>
    <div className={cn('aspect-square motion-reduce:hidden', className)}>
      <ImageMedia src={season.loading} alt='' preload className='size-full rounded-3xl' />
    </div>
    <div className='hidden motion-reduce:contents'>{children}</div>
  </>
);
