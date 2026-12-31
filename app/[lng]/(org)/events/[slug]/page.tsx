import { LanguageProps } from '@/components/types';
import { notFound } from 'next/navigation';
import { Language } from '@/i18n/settings';
import { prepareMetadataInfo } from '@/utils/metadata';
import { Metadata } from 'next';
import { getSingleHawkEventQuery } from '@/lib/payload/queries/hawkEvent';
import EventPage from '@/components/events/EventPage';
import { EventJsonLd, PageBreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { BASE_URL, SITE_NAME } from '@/lib/constants';
import { Suspense } from 'react';
import { PageLoading } from '@/components/layout';
import { getImagePayloadUrl } from '@/lib/image';
import { metaDescription } from '@/lib/richText';

// A missing document used to `return {}`, which inherits from the parent layout
// — and (org)/layout.tsx exports no metadata at all, so a mistyped slug rendered
// with no <title> (the tab showed the URL), no canonical and no robots rule.
const notFoundMetadata = (): Metadata => ({
  title: SITE_NAME,
  robots: { index: false, follow: false },
});

export async function generateMetadata(props: EventPageProps): Promise<Metadata> {
  const params = await props.params;
  const { lng, slug } = params;

  const event = await getSingleHawkEventQuery(slug, lng as Language);
  if (!event) return notFoundMetadata();

  return prepareMetadataInfo({
    title: event.heading || '',
    description: metaDescription(event.subheading, event.description),
    image: event.image,
    url: `/events/${slug}`,
    lng: lng as Language,
  });
}

type EventPageProps = { params: Promise<LanguageProps & { slug: string }> };

// Non-async shell so the <Suspense> boundary exists before `params` — a dynamic
// API on this route, since `[slug]` has no `generateStaticParams` — is awaited.
const SingleEventPage = (props: EventPageProps) => (
  <Suspense fallback={<PageLoading />}>
    <EventContent params={props.params} />
  </Suspense>
);

const EventContent = async ({ params }: { params: EventPageProps['params'] }) => {
  const { slug, lng } = await params;
  if (!slug) return notFound();

  const event = await getSingleHawkEventQuery(slug, lng);
  if (!event) notFound();

  const image = await getImagePayloadUrl(event.image);

  return (
    <>
      <EventJsonLd
        name={event.heading ?? slug}
        description={event.description || ''}
        startDate={event.date ?? event.createdAt}
        endDate={event.endDate ?? undefined}
        location={event.location ?? undefined}
        url={`${BASE_URL}/${lng}/events/${slug}`}
        image={image?.url ?? undefined}
      />
      <PageBreadcrumbJsonLd
        section='events'
        title={event.heading || slug}
        path={`/events/${slug}`}
        lng={lng}
      />
      <EventPage event={event} lng={lng} />
    </>
  );
};

export default SingleEventPage;
