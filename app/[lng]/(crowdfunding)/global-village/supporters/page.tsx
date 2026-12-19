import { Metadata } from 'next';
import { Language } from '@/i18n/settings';
import { getServerTranslation } from '@/i18n';
import { getCrowdfundingSettings } from '@/lib/payload/queries/globals/crowdfundingSettings';
import { getMetadataPageInfo } from '@/utils/metadata';
import { SITE_GET_URLS, transformUrl } from '@/utils/paths';
import SupportersHero from '@/components/Crowdfunding/supporters/SupportersHero';
import SupportersWall from '@/components/Crowdfunding/supporters/SupportersWall';
import { getWallLabels, toWallSupporters } from '@/components/Crowdfunding/supporters/server';

export async function generateMetadata(props: {
  params: Promise<{ lng: Language }>;
}): Promise<Metadata> {
  const { lng } = await props.params;
  return getMetadataPageInfo(lng, 'supporters_wall');
}

export const instant = false;

/** The Wall of Stars: every crowdfunding supporter on an interactive grid. */
const SupportersWallPage = async (props: { params: Promise<{ lng: Language }> }) => {
  const { lng } = await props.params;
  const [{ t }, settings] = await Promise.all([
    getServerTranslation(lng, 'crowdfunding'),
    getCrowdfundingSettings(lng),
  ]);

  const supporters = toWallSupporters(settings?.supporters);
  const labels = getWallLabels(t);
  const campaignHref = transformUrl(lng, SITE_GET_URLS.global_village);
  const joinHref = `${campaignHref}#rewards`;

  return (
    <>
      <SupportersHero
        supporters={supporters}
        labels={labels}
        lng={lng}
        joinHref={joinHref}
        campaignHref={campaignHref}
      />
      <SupportersWall supporters={supporters} labels={labels} joinHref={joinHref} />
    </>
  );
};

export default SupportersWallPage;
