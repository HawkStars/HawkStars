import type { ReactNode } from 'react';
import { LoadingArt, LogoScene } from '@/components/layout/LoadingArt';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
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
  <LoadingScreen art={<GalleryLoadingArt />}>{children}</LoadingScreen>
);
