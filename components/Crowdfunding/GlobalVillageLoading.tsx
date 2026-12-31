import type { ReactNode } from 'react';
import { LoadingArt, LogoScene } from '@/components/layout/LoadingArt';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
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
  <LoadingScreen art={<GlobalVillageLoadingArt />}>{children}</LoadingScreen>
);
