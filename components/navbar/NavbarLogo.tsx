import { ImageMedia } from '@/payload/components/Media';
import { cn } from '@/lib/utils';
import type { SeasonBrand } from '@/lib/seasonal/images';
import { hawkLogoMark } from '@/utils/models/images/logos';

type NavbarLogoProps = {
  season: SeasonBrand | null;
  alt: string;
  /** Rendered size in pixels; the visual size comes from `className`. */
  size: number;
  className?: string;
  /** Adds the slight zoom on hover. */
  zoomOnHover?: boolean;
};

/**
 * The falcon mark: dressed for the date on seasonal days, the regular one otherwise.
 * Visitors who prefer reduced motion always get the regular mark. The choice is made in
 * CSS, so it is right from the first paint; the hidden image is out of the
 * accessibility tree, so the logo is announced once.
 */
export const NavbarLogo = ({ season, alt, size, className, zoomOnHover }: NavbarLogoProps) => (
  <>
    {season && (
      <ImageMedia
        src={season.logo}
        alt={alt}
        width={size}
        height={size}
        preload
        className={cn(
          className,
          // Seasonal art keeps a margin around the falcon for its confetti;
          // scaling it up brings the falcon back to the regular mark's size.
          'scale-140 motion-reduce:hidden',
          zoomOnHover && 'hover:scale-145'
        )}
      />
    )}
    <ImageMedia
      src={hawkLogoMark}
      alt={alt}
      width={size}
      height={size}
      preload={!season}
      className={cn(
        className,
        season && 'hidden motion-reduce:block',
        zoomOnHover && 'hover:scale-105'
      )}
    />
  </>
);
