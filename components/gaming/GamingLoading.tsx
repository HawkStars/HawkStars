'use client';

import type { ReactNode } from 'react';
import { LoadingArt } from '@/components/layout/LoadingArt';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
import { SeasonalScene } from '@/components/layout/SeasonalScene';
import { ImageMedia } from '@/payload/components/Media';
import { hawkLogo } from '@/utils/models/images/logos';
import { useMainAppContext } from '@/utils/contexts/AppProvider';

/** The season's scene on seasonal dates; the logo tile otherwise, or with reduced motion. */
export const GamingLoadingArt = () => {
  const { season } = useMainAppContext();

  return (
    <LoadingArt className='bg-gaming-bg'>
      {season ? (
        <SeasonalScene season={season} className='w-72 lg:w-80'>
          <LogoTile />
        </SeasonalScene>
      ) : (
        <LogoTile preload />
      )}
    </LoadingArt>
  );
};

const LogoTile = ({ preload }: { preload?: boolean }) => (
  <div className='bg-bege-dark rounded-3xl p-4 motion-safe:animate-pulse'>
    <ImageMedia src={hawkLogo} alt='' width={200} preload={preload} />
  </div>
);

/** The gaming site's loading screen. */
export const GamingLoading = ({ children }: { children: ReactNode }) => (
  <LoadingScreen art={<GamingLoadingArt />}>{children}</LoadingScreen>
);
