import Link from 'next/link';
import { Metadata } from 'next';
import { Suspense } from 'react';
import { getServerTranslation } from '@/i18n';
import { Language } from '@/i18n/settings';
import { getMetadataPageInfo } from '@/utils/metadata';
import { SITE_GET_URLS, transformUrl } from '@/utils/paths';
import { LanguageProps } from '@/components/types';
import { News } from '@/payload-types';
import { getArtGalleryNewsQuery } from '@/lib/payload/queries/artwork';
import { cn } from '@/lib/utils';
import { PageHero } from '@/components/art/ui';
import { PageLoading } from '@/components/layout/PageLoading';
import { GalleryNewsCard } from '@/components/art/news/GalleryNewsCard';

const NEWS_TYPES: News['type'][] = ['news', 'blog', 'press_release', 'announcement', 'other'];

type GalleryNewsPageProps = {
  params: Promise<LanguageProps>;
  searchParams: Promise<{ type?: string }>;
};

export async function generateMetadata(props: GalleryNewsPageProps): Promise<Metadata> {
  const { lng } = await props.params;
  return getMetadataPageInfo(lng as Language, 'gallery_news');
}

// `searchParams` is only known per request, so it's awaited below the boundary: the title
// is prerendered and shows at once. The layout's own <Suspense> doesn't cover navigations
// between gallery pages.
export default async function GalleryNewsPage(props: GalleryNewsPageProps) {
  const { lng } = await props.params;
  const { t } = await getServerTranslation(lng, 'art');

  return (
    <>
      <PageHero title={t('news.title')} subtitle={t('news.subtitle')} />

      <section className='px-4 py-12 lg:px-8 lg:py-16'>
        <div className='mx-auto max-w-7xl'>
          <Suspense fallback={<PageLoading />}>
            <GalleryNewsList lng={lng} searchParams={props.searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

type GalleryNewsListProps = LanguageProps & Pick<GalleryNewsPageProps, 'searchParams'>;

async function GalleryNewsList({ lng, searchParams }: GalleryNewsListProps) {
  const params = await searchParams;
  const type = NEWS_TYPES.find((value) => value === params.type);
  const [{ t }, news] = await Promise.all([
    getServerTranslation(lng, 'art'),
    getArtGalleryNewsQuery(lng, { type }),
  ]);

  const baseUrl = transformUrl(lng, SITE_GET_URLS.gallery_news);
  const chips = [
    { label: t('news.all'), href: baseUrl, active: !type },
    ...NEWS_TYPES.map((value) => ({
      label: t(`news.types.${value}`),
      href: `${baseUrl}?type=${value}`,
      active: type === value,
    })),
  ];

  return (
    <>
      <nav aria-label={t('news.title')} className='border-art-line overflow-x-auto border-b pb-4'>
        <ul className='flex gap-2'>
          {chips.map((chip) => (
            <li key={chip.href}>
              <Link
                href={chip.href}
                scroll={false}
                aria-current={chip.active ? 'page' : undefined}
                className={cn(
                  'block shrink-0 border px-4 py-2 text-xs tracking-wider whitespace-nowrap transition-colors',
                  chip.active
                    ? 'border-art-gold-bright text-art-gold-bright'
                    : 'text-art-text-2 hover:text-art-text border-transparent'
                )}
              >
                {chip.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {news.docs.length > 0 ? (
        <div className='mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3'>
          {news.docs.map((article) => (
            <GalleryNewsCard key={article.id} article={article} lng={lng} />
          ))}
        </div>
      ) : (
        <p className='text-art-text-2 py-20 text-center'>{t('news.empty')}</p>
      )}
    </>
  );
}
