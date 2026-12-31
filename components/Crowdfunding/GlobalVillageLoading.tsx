import type { ReactNode } from 'react';
import { LoadingArt, LOGO_SCENE_MS, LogoScene } from '@/components/layout/LoadingArt';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
import { LOADING_FREQUENCY } from '@/lib/loadingFrequency';
import { globalVillageLogo } from '@/utils/models/images/logos';
import globalVillageScene from '@/public/images/loading/global-village.svg';

/** Always the Global Village logo, whatever the season. */
export const GlobalVillageLoadingArt = () => (
  <LoadingArt className='bg-crowdfunding-bg'>
    <LogoScene scene={globalVillageScene} logo={globalVillageLogo} />
  </LoadingArt>
);

/** The loading screen of Global Village and crowdfunding. */
export const GlobalVillageLoading = ({ children }: { children: ReactNode }) => (
  <LoadingScreen
    art={<GlobalVillageLoadingArt />}
    playMs={LOGO_SCENE_MS}
    frequency={LOADING_FREQUENCY.globalVillage}
  >
    {children}
  </LoadingScreen>
);
