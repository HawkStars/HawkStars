import type {
  GenerateDescription,
  GenerateImage,
  GenerateTitle,
  GenerateURL,
} from '@payloadcms/plugin-seo/types';
import { fallbackLng } from '@/i18n/settings';
import { metaDescription } from '@/lib/richText';
import { BASE_URL, SITE_NAME } from '@/lib/constants';
import { SITE_GET_URLS, transformUrl } from '@/utils/paths';

/**
 * What the "Auto-generate" buttons in the admin's SEO tab fill in, and the address shown
 * in its search preview. These run for every collection and global with an SEO tab, which
 * name their title, image and text fields differently.
 */

/** Public path of each collection's detail page. Initiatives share one page. */
const COLLECTION_PATHS: Record<string, string> = {
  artworks: SITE_GET_URLS.artwork,
  curators: '/curator',
  hawk_events: SITE_GET_URLS.events,
  hawk_projects: SITE_GET_URLS.projects,
  news: SITE_GET_URLS.news,
  pages: '',
};

const GLOBAL_PATHS: Record<string, string> = {
  'events-list': SITE_GET_URLS.events,
  'projects-list': SITE_GET_URLS.projects,
  'news-list': SITE_GET_URLS.news,
};

const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export const generateSeoTitle: GenerateTitle = ({ doc }) =>
  asText(doc?.title) || asText(doc?.heading) || asText(doc?.name) || SITE_NAME;

/** Empty when the document has no text to summarise, so the editor sees it is missing. */
export const generateSeoDescription: GenerateDescription = ({ doc }) =>
  metaDescription(
    null,
    doc?.description,
    doc?.subheading,
    doc?.lead,
    doc?.details?.text,
    doc?.synopsis
  ) ?? '';

/** An upload field holds the media itself; an `ImageType` group holds it under `image`. */
export const generateSeoImage: GenerateImage = ({ doc }) => {
  const field = doc?.mainImage ?? doc?.coverImage ?? doc?.image;
  return (field && typeof field === 'object' && 'imageType' in field ? field.image : field) ?? '';
};

export const generateSeoUrl: GenerateURL = ({ doc, collectionSlug, globalSlug, locale }) => {
  const collectionPath = collectionSlug ? COLLECTION_PATHS[collectionSlug] : undefined;
  let path: string = globalSlug ? (GLOBAL_PATHS[globalSlug] ?? '') : '';

  if (collectionSlug === 'initiatives') path = SITE_GET_URLS.initiatives;
  else if (collectionPath !== undefined && doc?.slug) path = `${collectionPath}/${doc.slug}`;

  return `${BASE_URL}${transformUrl(locale ?? fallbackLng, path)}`;
};
