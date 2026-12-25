import { getServerTranslation } from '@/i18n';
import type { Language } from '@/i18n/settings';
import { HomeHero } from './HomeHero';
import { HomeMarquee } from './HomeMarquee';
import { HomeRecap } from './HomeRecap';
import { HomeMission } from './HomeMission';
import { HomePillars } from './HomePillars';
import { HomeImpact } from './HomeImpact';
import { HomeTimeline } from './HomeTimeline';
import { HomeVillage } from './HomeVillage';
import { HomeGallery } from './HomeGallery';
import { HomeInvolve } from './HomeInvolve';

/**
 * The static landing page. All copy lives in `i18n/locales/{pt,en}/home.json`
 * and imagery in `public/images`, except the recap photo (a Cloudinary URL) — nothing here
 * reads from Payload.
 */
export const HomeLanding = async ({ lng }: { lng: Language }) => {
  const { t } = await getServerTranslation(lng, 'home');

  return (
    <>
      <HomeHero t={t} lng={lng} />
      <HomeMarquee t={t} />
      <HomeRecap t={t} lng={lng} />
      <HomeMission t={t} />
      <HomePillars t={t} lng={lng} />
      <HomeImpact t={t} lng={lng} />
      <HomeTimeline t={t} />
      <HomeVillage t={t} lng={lng} />
      <HomeGallery t={t} lng={lng} />
      <HomeInvolve t={t} lng={lng} />
    </>
  );
};
