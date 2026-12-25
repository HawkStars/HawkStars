'use client';

import type { ReactNode } from 'react';
import { LoadingArt } from '@/components/layout/LoadingArt';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
import { SeasonalScene } from '@/components/layout/SeasonalScene';
import { ImageMedia } from '@/payload/components/Media';
import { hawkLogo } from '@/utils/models/images/logos';
import { useMainAppContext } from '@/utils/contexts/AppProvider';

/** The season's scene on seasonal dates, the Hawk Stars logo on a light tile otherwise. */
export const GamingLoadingArt = () => {
  const { season } = useMainAppContext();

  return (
    <LoadingArt className='bg-gaming-bg'>
      {season ? (
        <SeasonalScene
          season={season}
          className='w-72 rounded-3xl motion-reduce:bg-white lg:w-80'
        />
      ) : (
        <div className='bg-bege-dark rounded-3xl p-4 motion-safe:animate-pulse'>
          <ImageMedia src={hawkLogo} alt='' width={200} preload />
        </div>
      )}
    </LoadingArt>
  );
};

/** The gaming site's loading screen. */
export const GamingLoading = ({ children }: { children: ReactNode }) => (
  <LoadingScreen art={<GamingLoadingArt />}>{children}</LoadingScreen>
);
