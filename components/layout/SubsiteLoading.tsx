'use client';

import { ImageMedia } from '@/payload/components/Media';
import { hawkLogo } from '@/utils/models/images/logos';
import { useMainAppContext } from '@/utils/contexts/AppProvider';
import { SeasonalScene } from './SeasonalScene';

/** Loading state of the dark sub-sites (crowdfunding, gaming). */
export const SubsiteLoading = () => {
  const { season } = useMainAppContext();

  return (
    <div className='mx-auto mt-10 flex w-1/2 justify-center align-middle lg:mt-20'>
      {season ? (
        <SeasonalScene
          season={season}
          className='motion-safe:animate-logo-enter w-60 shrink-0 rounded-3xl motion-reduce:bg-white'
        />
      ) : (
        <div className='bg-bege-dark animate-pulse rounded-3xl p-4'>
          <ImageMedia src={hawkLogo} alt='' width={200} />
        </div>
      )}
    </div>
  );
};
