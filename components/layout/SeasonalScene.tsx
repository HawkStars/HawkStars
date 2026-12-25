import { ImageMedia } from '@/payload/components/Media';
import { cn } from '@/lib/utils';
import type { SeasonBrand } from '@/lib/seasonal/images';

type SeasonalSceneProps = {
  season: SeasonBrand;
  className?: string;
};

/**
 * The season's animated loading scene. An SVG in an `<img>` can't be paused from the
 * page, and frozen mid-story some scenes don't show the logo at all — so visitors who
 * prefer reduced motion get the season's logo instead, which holds still for them.
 */
export const SeasonalScene = ({ season, className }: SeasonalSceneProps) => (
  <div className={cn('aspect-square', className)}>
    <ImageMedia
      src={season.loading}
      alt=''
      preload
      className='size-full rounded-3xl motion-reduce:hidden'
    />
    <ImageMedia src={season.logo} alt='' className='hidden size-full motion-reduce:block' />
  </div>
);
