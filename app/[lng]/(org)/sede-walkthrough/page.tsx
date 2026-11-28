import { Metadata } from 'next';
import SedeWalkthrough from '@/components/sede3d/walkthrough/SedeWalkthrough';
import {
  MOCK_BUILDING_SIGN,
  MOCK_TRAINING_ROOM_SIGNS,
} from '@/components/sede3d/walkthrough/trainingRoomSigns';
import { SITE_NAME } from '@/lib/constants';
import PT from '@/i18n/locales/pt/sede-walkthrough.json';
import EN from '@/i18n/locales/en/sede-walkthrough.json';
import { Language } from '@/i18n/settings';
import { LanguagePageProps } from '../types';

/**
 * First-person walkthrough of the architect's Revit model of the headquarters (converted for the
 * web by revit_glb.py, public/models/sede-revit.glb). A test page: noindex
 * and nofollow here, disallowed in robots.ts, not in the sitemap or the navigation.
 *
 * The training-room signs are mock data for now; they will come from Payload (sponsor or
 * partner logos linked to each room), fetched here on the server and passed down.
 */
export async function generateMetadata(props: LanguagePageProps): Promise<Metadata> {
  const { lng } = await props.params;
  // read statically: i18next in generateMetadata would make the route's metadata dynamic
  const texts = (lng as Language) === 'en' ? EN : PT;
  return {
    title: `${texts.metaTitle} | ${SITE_NAME}`,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false, noimageindex: true },
    },
  };
}

const SedeWalkthroughPage = () => (
  <SedeWalkthrough signs={MOCK_TRAINING_ROOM_SIGNS} building={MOCK_BUILDING_SIGN} />
);

export default SedeWalkthroughPage;
