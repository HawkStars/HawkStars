import type { ReactNode } from 'react';
import type { StaticImageData } from 'next/image';
import { ImageMedia } from '@/payload/components/Media';
import { cn } from '@/lib/utils';

/**
 * The frame of a loading picture: fills its positioned parent and centres what's inside.
 * Each site supplies its own background and artwork (`HawkStarsLoading`, `GalleryLoading`…).
 */
export const LoadingArt = ({ className, children }: { className: string; children: ReactNode }) => (
  <div
    className={cn('absolute inset-0 flex flex-col items-center justify-center gap-8', className)}
  >
    {children}
  </div>
);

/** One loop of the `LogoScene` files: the logo draws itself, holds and clears. */
export const LOGO_SCENE_MS = 3200;

/**
 * A sub-site's logo drawing itself. The scene's background extends past its frame, so it
 * fills the screen at any proportion with the logo in the middle. An SVG in an `<img>`
 * can't be paused from the page, so reduced motion gets the still logo.
 */
export const LogoScene = ({ scene, logo }: { scene: StaticImageData; logo: StaticImageData }) => (
  <>
    <ImageMedia
      src={scene}
      alt=''
      preload
      className='absolute inset-0 size-full motion-reduce:hidden'
    />
    <ImageMedia src={logo} alt='' width={280} className='hidden motion-reduce:block' />
  </>
);
