/**
 *
 *  WEBSITE ROUTES
 * TODO: change this to the dynamic routes
 **/

import { Language } from '@/i18n/settings';
import { BASE_URL } from '@/lib/constants';

export const SITE_GET_URLS = {
  contribute: '/contribute',
  artwork: '/artwork',
  artists: '/artist',
  history: '/history',
  events: '/events',
  events_archive: '/events/archive',
  gallery: '/art',
  gallery_news: '/art/news',
  home: '/',
  news: '/news',
  agenda: '/agenda',
  partners: '/partners',
  initiatives: '/initiatives',
  projects: '/projects',
  projects_archive: '/projects/archive',
  erasmus: '/erasmus',
  erasmus_key_action: '/erasmus/key-action',
  erasmus_join: '/erasmus/join',
  erasmus_archive: '/erasmus/archive',
  how_to_help_us: '/how-to-help-us',
  members_corner: '/members-corner',
  transparency: '/transparency',
  crowdfunding: '/crowdfunding',
  global_village: '/global-village',
  supporters_wall: '/global-village/supporters',
  sede3d: '/sede-3d',
  gaming: '/gaming',
  team: '/team',
  terms: '/store/terms',
  impact: '/impact',
  reports: '/reports',
  pinhel: '/pinhel',
  press: '/press',
} as const;

/**
 * CMS pages (Pages collection) whose content code reads or links to.
 * `village` is retired: /village redirects to /global-village (next.config.ts), whose story
 * now lives in Crowdfunding Settings → Village Story. Kept only so the sitemap skips the old
 * page until it is deleted. Link to SITE_GET_URLS.global_village.
 */
export const CMS_PAGE_URLS = {
  about: '/ong',
  village: '/village',
} as const;

export const allUrls = {
  ...SITE_GET_URLS,
  members_corner_submit: '/members-corner/submit',
};

export type HawkStarsPaths = keyof typeof SITE_GET_URLS;

/**
 *
 * EXTERNAL
 *
 **/

/**
 *
 *
 * UTILS
 *
 */

export const transformUrl = (
  lng: string,
  url: string,
  searchParams?: { [key: string]: string | number }
) => {
  if (!lng) return url;

  const link = new URL(`${BASE_URL}/${lng}${url}`);
  if (!searchParams) return link.pathname;

  for (const [param, value] of Object.entries(searchParams)) {
    link.searchParams.append(param, String(value));
  }

  return link.pathname + link.search;
};

const PATHS_TO_WEBSITE = {
  hawk_events: '/events',
  news: '/news',
  hawk_projects: '/projects',
  pages: '',
} as { [x in 'hawk_events' | 'news' | 'hawk_projects' | 'pages']: string };

export const createUrlByCollection = (
  relation: 'hawk_events' | 'news' | 'hawk_projects' | 'pages',
  lng: Language,
  slug?: string | null,
  section?: string | null
) => {
  const currentPath = PATHS_TO_WEBSITE[relation];

  return `/${lng}${currentPath}${slug ? `/${slug}` : ''}${section ? `#${section}` : ''}`;
};

/**
 *
 * METADATA
 *
 * */
type MetadataRoute = {
  url: string;
  priority: number;
};

export const routes = [
  { url: SITE_GET_URLS.home, priority: 1 },
  { url: SITE_GET_URLS.team, priority: 0.3 },
  { url: SITE_GET_URLS.global_village, priority: 1 },
  { url: SITE_GET_URLS.supporters_wall, priority: 0.5 },
  { url: SITE_GET_URLS.sede3d, priority: 0.6 },
  { url: SITE_GET_URLS.gaming, priority: 0.3 },
  { url: SITE_GET_URLS.partners, priority: 0.3 },
  { url: SITE_GET_URLS.initiatives, priority: 0.5 },
  { url: SITE_GET_URLS.contribute, priority: 1 },
  { url: SITE_GET_URLS.transparency, priority: 1 },
  { url: SITE_GET_URLS.history, priority: 0.5 },
  { url: SITE_GET_URLS.gallery, priority: 0.8 },
  { url: SITE_GET_URLS.artwork, priority: 0.7 },
  { url: SITE_GET_URLS.artists, priority: 0.6 },
  { url: SITE_GET_URLS.gallery_news, priority: 0.5 },
  { url: SITE_GET_URLS.projects, priority: 0.7 },
  { url: SITE_GET_URLS.projects_archive, priority: 0.4 },
  { url: SITE_GET_URLS.events, priority: 0.7 },
  { url: SITE_GET_URLS.events_archive, priority: 0.4 },
  { url: SITE_GET_URLS.erasmus, priority: 0.7 },
  { url: SITE_GET_URLS.erasmus_key_action, priority: 0.6 },
  { url: SITE_GET_URLS.erasmus_join, priority: 0.7 },
  { url: SITE_GET_URLS.erasmus_archive, priority: 0.5 },
  { url: SITE_GET_URLS.how_to_help_us, priority: 0.8 },
  { url: SITE_GET_URLS.members_corner, priority: 0.7 },
  { url: SITE_GET_URLS.agenda, priority: 0.7 },
  { url: SITE_GET_URLS.news, priority: 0.6 },
  { url: SITE_GET_URLS.terms, priority: 0.3 },
  { url: SITE_GET_URLS.impact, priority: 0.7 },
  { url: SITE_GET_URLS.reports, priority: 0.6 },
  { url: SITE_GET_URLS.pinhel, priority: 0.6 },
  { url: SITE_GET_URLS.press, priority: 0.5 },
] as MetadataRoute[];

// z.url() alone accepts schemes like javascript:, data: and vbscript:, which
// become a stored-XSS vector once these URLs are rendered (img src / iframe /
// anchor href) after an admin confirms the submission. Restrict to http(s).
export const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * A URL a CMS editor may use as a link target: http(s), plus `mailto:` and `tel:` for
 * contact buttons. Anything else (javascript:, data:, vbscript:…) is rejected, as in
 * `isHttpUrl`. Use `isHttpUrl` where only a web resource makes sense (images, embeds).
 */
export const isLinkUrl = (value: string) => {
  if (isHttpUrl(value)) return true;
  try {
    const { protocol } = new URL(value);
    return protocol === 'mailto:' || protocol === 'tel:';
  } catch {
    return false;
  }
};
