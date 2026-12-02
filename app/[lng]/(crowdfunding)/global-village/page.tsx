import { Metadata } from 'next';
import { Language } from '@/i18n/settings';
import { getServerTranslation } from '@/i18n';
import { getCrowdfundingSettings } from '@/lib/payload/queries/globals/crowdfundingSettings';
import { getSinglePageSlug } from '@/lib/payload/queries/page';
import { CMS_PAGE_URLS } from '@/utils/paths';
import { getMetadataPageInfo } from '@/utils/metadata';
import VillageCrowdfundingContent from '@/components/Crowdfunding/village/VillageCrowdfundingContent';
import { getPageVillageBlocks, type VillageBlock } from '@/components/Crowdfunding/village/utils';

/**
 * The Global Village story (Crowdfunding Settings → Village Story) and the campaign on one page,
 * in the campaign palette. Indexable and in the sitemap; /crowdfunding stays live but noindex
 * so the two don't compete for the same searches.
 */
export async function generateMetadata(props: {
  params: Promise<{ lng: Language }>;
}): Promise<Metadata> {
  const { lng } = await props.params;
  return getMetadataPageInfo(lng, 'global_village');
}

export const instant = false;

const VillageCrowdfundingPage = async (props: { params: Promise<{ lng: Language }> }) => {
  const { lng } = await props.params;
  const [{ t }, settings, village] = await Promise.all([
    getServerTranslation(lng, 'crowdfunding'),
    getCrowdfundingSettings(lng),
    getSinglePageSlug(CMS_PAGE_URLS.village.slice(1), lng),
  ]);

  if (!settings) return null;

  // TEMPORARY fallback: read the old CMS `village` page until Crowdfunding Settings →
  // Village Story has been filled in. Remove it (and the page fetch) once it has.
  const story: VillageBlock[] = settings.villageStory?.length
    ? settings.villageStory
    : village
      ? getPageVillageBlocks(village)
      : [];

  return <VillageCrowdfundingContent settings={settings} story={story} t={t} lng={lng} />;
};

export default VillageCrowdfundingPage;
