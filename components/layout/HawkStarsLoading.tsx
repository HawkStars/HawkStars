'use client';

import type { ReactNode } from 'react';
import { ImageMedia } from '@/payload/components/Media';
import { hawkLogo } from '@/utils/models/images/logos';
import { useMainAppContext } from '@/utils/contexts/AppProvider';
import { LoadingArt } from './LoadingArt';
import { LoadingScreen } from './LoadingScreen';
import { LOADING_FREQUENCY } from '@/lib/loadingFrequency';
import { SEASONAL_SCENE_MS, SeasonalScene } from './SeasonalScene';

const LOGO_WIDTH = 240;

// The shine is masked to the logo's own silhouette, so the light only moves across
// the mark and lettering — never across the empty background around it.
const logoMask = {
  maskImage: `url(${hawkLogo.src})`,
  WebkitMaskImage: `url(${hawkLogo.src})`,
  maskSize: 'contain',
  WebkitMaskSize: 'contain',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
  maskPosition: 'center',
  WebkitMaskPosition: 'center',
} as const;

/** The light's first sweep across the logo: `animate-logo-shine`, delay included. */
const LOGO_MS = 2600;

/** The season's scene on seasonal dates; the Hawk Stars logo otherwise, or with reduced motion. */
export const HawkStarsLoadingArt = () => {
  const { season } = useMainAppContext();

  return (
    <LoadingArt className='bg-white'>
      {season ? (
        <SeasonalScene season={season} className='w-72 lg:w-80'>
          <ShiningLogo />
        </SeasonalScene>
      ) : (
        <ShiningLogo preload />
      )}
    </LoadingArt>
  );
};

/** The main site's loading screen. */
export const HawkStarsLoading = ({ children }: { children: ReactNode }) => {
  const { season } = useMainAppContext();

  return (
    <LoadingScreen
      art={<HawkStarsLoadingArt />}
      playMs={season ? SEASONAL_SCENE_MS : LOGO_MS}
      frequency={LOADING_FREQUENCY.seasonal}
    >
      {children}
    </LoadingScreen>
  );
};

const ShiningLogo = ({ preload }: { preload?: boolean }) => (
  <>
    <div className='relative' style={{ width: LOGO_WIDTH }}>
      <ImageMedia src={hawkLogo} alt='' width={LOGO_WIDTH} preload={preload} />
      <span aria-hidden='true' className='absolute inset-0 overflow-hidden' style={logoMask}>
        <span className='motion-safe:animate-logo-shine absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] bg-linear-to-r from-transparent via-white/80 to-transparent' />
      </span>
    </div>

    <div aria-hidden='true' className='bg-bege-dark h-1 w-40 overflow-hidden rounded-full'>
      <span className='bg-green motion-safe:animate-loading-bar block h-full w-1/3 rounded-full' />
    </div>
  </>
);
