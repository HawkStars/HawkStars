import type { ReactNode } from 'react';
import { LoadingArt, LOGO_SCENE_MS, LogoScene } from '@/components/layout/LoadingArt';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
import { LOADING_FREQUENCY } from '@/lib/loadingFrequency';
import galleryLogo from '@/public/images/art-gallery/logo-cabecalho.svg';
import galleryScene from '@/public/images/loading/galeria-de-arte.svg';

/** Always the gallery's logo, whatever the season. */
export const GalleryLoadingArt = () => (
  <LoadingArt className='bg-art-charcoal'>
    <LogoScene scene={galleryScene} logo={galleryLogo} />
  </LoadingArt>
);

/** The Art Gallery's loading screen. */
export const GalleryLoading = ({ children }: { children: ReactNode }) => (
  <LoadingScreen
    art={<GalleryLoadingArt />}
    playMs={LOGO_SCENE_MS}
    frequency={LOADING_FREQUENCY.gallery}
  >
    {children}
  </LoadingScreen>
);
