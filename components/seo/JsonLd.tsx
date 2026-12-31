import { Language } from '@/i18n/settings';
import { BASE_URL, SITE_LEGAL_NAME, SITE_NAME, SOCIAL_LINKS } from '@/lib/constants';

type BreadcrumbItem = {
  name: string;
  url: string;
};

/**
 * Organization + WebSite JSON-LD — renders once in root layout.
 */
export function OrganizationJsonLd({ lng }: { lng: string }) {
  // One object with a shared `@context` and an `@graph`, not a top-level array:
  // crawlers and in-app browser scripts commonly read `data['@context']` straight
  // off the parsed tag, which throws on an array (seen in Sentry as
  // "r['@context'].toLowerCase" on every org page).
  const graph = [
    {
      '@type': 'NGO',
      '@id': `${BASE_URL}/#organization`,
      name: SITE_NAME,
      legalName: SITE_LEGAL_NAME,
      alternateName: ['Hawk Stars', 'Associação HawkStars'],
      url: BASE_URL,
      logo: `${BASE_URL}/images/logos/logo.webp`,
      description:
        lng === 'pt'
          ? 'Associação HawkStars - Educação, Inovação e Desenvolvimento em Pinhel, Portugal.'
          : 'Hawk Stars NGO — Education, Innovation and Development in Pinhel, Portugal.',
      foundingDate: '2022-04', // as published on the press page (i18n press.json)
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Pinhel',
        addressRegion: 'Guarda',
        addressCountry: 'PT',
      },
      sameAs: Object.values(SOCIAL_LINKS),
      // No `nonprofitStatus`: the schema.org enumeration is US-centric and the
      // value here was 'Nonprofit501c3', a claim of US 501(c)(3) charitable status
      // for a Portuguese association. Publishing a false machine-readable claim
      // about legal status on a site that solicits donations is a trust problem,
      // not a schema nit. Re-add only with a NonprofitType matching the actual
      // Portuguese registration.
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: BASE_URL,
      name: SITE_NAME,
      publisher: { '@id': `${BASE_URL}/#organization` },
      inLanguage: ['pt', 'en'],
      // No `potentialAction`: the Sitelinks Searchbox declared here pointed at
      // `/{lng}/projects?q=`, and no route in the app reads a `q` param — the
      // projects page filters on type/year only — so it resolved to an unfiltered
      // project list. `{lng}` was also an undeclared template variable, which
      // invalidates the EntryPoint on its own. Restore this when a real site
      // search exists, with every variable declared in `query-input`.
    },
  ];
  const schema = { '@context': 'https://schema.org', '@graph': graph };

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}

/**
 * Breadcrumb JSON-LD — use on inner pages.
 */
export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}

const BREADCRUMB_SECTIONS = {
  news: { path: '/news', pt: 'Notícias', en: 'News' },
  events: { path: '/events', pt: 'Eventos', en: 'Events' },
  projects: { path: '/projects', pt: 'Projetos', en: 'Projects' },
  erasmus: { path: '/erasmus', pt: 'Erasmus+', en: 'Erasmus+' },
  artwork: { path: '/artwork', pt: 'Obras de Arte', en: 'Artworks' },
  artist: { path: '/artist', pt: 'Artistas', en: 'Artists' },
  // Curators have no list page of their own; the gallery home presents them.
  curator: { path: '/art', pt: 'Galeria de Arte', en: 'Art Gallery' },
} as const;

/**
 * Home › section › page trail for a detail page, shown by Google in place of the raw URL.
 */
export function PageBreadcrumbJsonLd({
  section,
  title,
  path,
  lng: rawLng,
}: {
  section: keyof typeof BREADCRUMB_SECTIONS;
  title: string;
  /** Path without the language, e.g. `/news/my-article`. */
  path: string;
  lng: string;
}) {
  const lng = rawLng === 'en' ? 'en' : 'pt';
  const root = `${BASE_URL}/${lng}`;
  const parent = BREADCRUMB_SECTIONS[section];

  return (
    <BreadcrumbJsonLd
      items={[
        { name: lng === 'pt' ? 'Início' : 'Home', url: root },
        { name: parent[lng], url: `${root}${parent.path}` },
        { name: title, url: `${root}${path}` },
      ]}
    />
  );
}

/**
 * Artwork page JSON-LD. No `offers`: the catalogue price excludes VAT, and a price that
 * differs from what the buyer pays is worse than none.
 */
export function ArtworkJsonLd({
  title,
  description,
  path,
  image,
  artist,
  category,
  technique,
  year,
  lng,
}: {
  title: string;
  description?: string;
  path: string;
  image?: string | null;
  artist?: { name: string; path: string };
  category?: string | null;
  technique?: string | null;
  year?: number | null;
  lng: Language;
}) {
  const root = `${BASE_URL}/${lng}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VisualArtwork',
    name: title,
    url: `${root}${path}`,
    ...(description && { description }),
    ...(image && { image }),
    ...(artist && {
      creator: { '@type': 'Person', name: artist.name, url: `${root}${artist.path}` },
    }),
    ...(category && { artform: category }),
    ...(technique && { artMedium: technique }),
    ...(year && { dateCreated: String(year) }),
    inLanguage: lng,
  };

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}

/**
 * Generic page-level JSON-LD for WebPage type.
 */
export function WebPageJsonLd({
  title,
  description,
  url,
  lng,
}: {
  title: string;
  description: string;
  url: string;
  lng: Language;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': url,
    url,
    name: title,
    description,
    inLanguage: lng,
    isPartOf: { '@id': `${BASE_URL}/#website` },
    about: { '@id': `${BASE_URL}/#organization` },
  };

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}

/**
 * Event JSON-LD for project / event pages.
 */
export function EventJsonLd({
  name,
  description,
  startDate,
  endDate,
  location,
  url,
  image,
}: {
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  location?: string;
  url: string;
  image?: string;
}) {
  // `location` is a required property of schema.org/Event, and Google rejects the
  // whole Event rather than degrading it. Emitting an Event without one produced
  // invalid markup on every event page; emitting a *guessed* one (this previously
  // hardcoded "Pinhel, PT" around whatever name it was given, which is wrong for
  // every international event) publishes a false claim. So when the CMS field is
  // empty we render nothing at all — no structured data is strictly better than
  // invalid or fabricated structured data.
  if (!location) return null;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name,
    description,
    startDate,
    ...(endDate && { endDate }),
    url,
    ...(image && { image }),
    location: {
      '@type': 'Place',
      name: location,
    },
    organizer: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: BASE_URL,
    },
  };

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}

/**
 * Article JSON-LD for news articles and blog posts.
 */
export function ArticleJsonLd({
  title,
  description,
  url,
  image,
  publishedAt,
  modifiedAt,
  lng,
}: {
  title: string;
  description?: string;
  url: string;
  image?: string;
  publishedAt?: string;
  modifiedAt?: string;
  lng: Language;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: title,
    ...(description && { description }),
    url,
    ...(image && { image }),
    ...(publishedAt && { datePublished: publishedAt }),
    ...(modifiedAt && { dateModified: modifiedAt }),
    inLanguage: lng,
    isPartOf: { '@id': `${BASE_URL}/#website` },
    publisher: {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: SITE_NAME,
      url: BASE_URL,
    },
    author: {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: SITE_NAME,
    },
  };

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}
