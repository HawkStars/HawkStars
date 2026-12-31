import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Language } from '@/i18n/settings';
import { getSingleNewsSlug } from '@/lib/payload/queries/news';
import { prepareMetadataInfo } from '@/utils/metadata';
import { LanguageProps } from '@/components/types';
import { getImagePayloadUrl, getShareImage } from '@/lib/image';
import { metaDescription } from '@/lib/richText';
import { ArticleJsonLd, PageBreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { BASE_URL, SITE_NAME } from '@/lib/constants';
import NewsSingleHero from '@/components/news/single/NewsSingleHero';
import NewsSingleHeroNoImage from '@/components/news/single/NewsSingleHeroNoImage';
import NewsSingleInformation from '@/components/news/single/NewsSingleInformation';
import NewsSingleGallery from '@/components/news/single/NewsSingleGallery';
import NewsShareBar from '@/components/news/single/NewsShareBar';
import NewsMoreSection from '@/components/news/single/NewsMoreSection';
import { Suspense } from 'react';
import { PageLoading } from '@/components/layout';

type NewsSlugPageProps = {
  params: Promise<LanguageProps & { slug: string }>;
};

// A missing document used to `return {}`, which inherits from the parent layout
// — and (org)/layout.tsx exports no metadata at all, so a mistyped slug rendered
// with no <title> (the tab showed the URL), no canonical and no robots rule.
const notFoundMetadata = (): Metadata => ({
  title: SITE_NAME,
  robots: { index: false, follow: false },
});

export async function generateMetadata(props: NewsSlugPageProps): Promise<Metadata> {
  const params = await props.params;
  const { lng, slug } = params;

  const article = await getSingleNewsSlug(slug, lng as Language);
  if (!article) return notFoundMetadata();

  return prepareMetadataInfo({
    title: article.meta?.title || article.title,
    description: metaDescription(article.meta?.description, article.lead, article.details?.text),
    image: getShareImage({ ...article, cover: article.mainImage }),
    url: `/news/${slug}`,
    lng: lng as Language,
  });
}

// There is no `generateStaticParams` for [slug], so `params` is a dynamic API
// here and awaiting it in the page body keeps the route blocking however well
// `getSingleNewsSlug` is cached. The promise is handed to a child that awaits it
// inside the boundary instead, which is what `instant = false` was papering over.
const NewsSlugPage = (props: NewsSlugPageProps) => (
  <Suspense fallback={<PageLoading />}>
    <NewsArticleContent params={props.params} />
  </Suspense>
);

const NewsArticleContent = async ({ params }: { params: NewsSlugPageProps['params'] }) => {
  const { lng, slug } = await params;

  const article = await getSingleNewsSlug(slug, lng as Language);
  if (!article) notFound();

  const { title, mainImage, publishedAt } = article;
  const heroImage = getImagePayloadUrl(mainImage);

  return (
    <>
      <ArticleJsonLd
        title={title}
        url={`${BASE_URL}/${lng}/news/${slug}`}
        description={metaDescription(
          article.meta?.description,
          article.lead,
          article.details?.text
        )}
        image={getShareImage({ ...article, cover: mainImage })?.url}
        publishedAt={publishedAt ?? undefined}
        modifiedAt={article?.updatedAt ?? undefined}
        lng={lng as Language}
      />
      <PageBreadcrumbJsonLd section='news' title={title} path={`/news/${slug}`} lng={lng} />
      {/* ── Hero ── */}
      {heroImage ? (
        <NewsSingleHero {...article} heroImage={heroImage} lng={lng as Language} />
      ) : (
        <NewsSingleHeroNoImage {...article} lng={lng as Language} />
      )}

      <NewsSingleInformation {...article} />
      <div className='rt-column pb-12'>
        <NewsShareBar url={`${BASE_URL}/${lng}/news/${slug}`} title={title} lng={lng as Language} />
      </div>
      <NewsSingleGallery gallery={article.gallery} />
      <NewsMoreSection currentSlug={slug} lng={lng as Language} />
    </>
  );
};

export default NewsSlugPage;
