import { SITE_NAME } from '@/lib/constants';
import { LanguageProps } from '@/components/types';
import { notFound } from 'next/navigation';
import { Language } from '@/i18n/settings';
import { prepareMetadataInfo } from '@/utils/metadata';
import { getShareImage } from '@/lib/image';
import { metaDescription } from '@/lib/richText';
import { PageBreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { Metadata } from 'next';
import { getSingleProjectsQuery } from '@/lib/payload/queries/projects';
import NewsSingleGallery from '@/components/news/single/NewsSingleGallery';
import ProjectsSingleHero from '@/components/projects/single/ProjectsSingleHero';
import SingleProjectObjectives from '@/components/projects/single/SingleProjectObjectives';
import SingleProjectPartners from '@/components/projects/single/SingleProjectPartners';
import SingleProjectPhases from '@/components/projects/single/SingleProjectPhases';
import SingleProjectReports from '@/components/projects/single/SingleProjectReports';
import SingleProjectResults from '@/components/projects/single/SingleProjectResults';
import SingleProjectTravelMapWrapper from '@/components/projects/single/SingleProjectTravelMapWrapper';
import { Suspense } from 'react';
import { PageLoading } from '@/components/layout';

// A missing document used to `return {}`, which inherits from the parent layout
// — and (org)/layout.tsx exports no metadata at all, so a mistyped slug rendered
// with no <title> (the tab showed the URL), no canonical and no robots rule.
const notFoundMetadata = (): Metadata => ({
  title: SITE_NAME,
  robots: { index: false, follow: false },
});

export async function generateMetadata(props: ProjectPageProps): Promise<Metadata> {
  const params = await props.params;
  const { lng, slug } = params;

  const project = await getSingleProjectsQuery(slug, lng as Language);
  if (!project) return notFoundMetadata();

  const seoTitle = project.meta?.title || project.heading;
  const seoDescription = metaDescription(project.meta?.description, project.details?.text);

  return prepareMetadataInfo({
    title: seoTitle,
    description: seoDescription,
    image: getShareImage({ ...project, cover: project.coverImage }),
    url: `/projects/${slug}`,
    lng: lng as Language,
  });
}

type ProjectPageProps = { params: Promise<LanguageProps & { slug: string }> };

const ProjectServerPage = (props: ProjectPageProps) => (
  <Suspense fallback={<PageLoading />}>
    <ProjectContent params={props.params} />
  </Suspense>
);

const ProjectContent = async ({ params }: { params: ProjectPageProps['params'] }) => {
  const { slug, lng } = await params;
  if (!slug) return notFound();

  const project = await getSingleProjectsQuery(slug, lng);
  if (!project) notFound();

  return (
    <div>
      <PageBreadcrumbJsonLd
        section='projects'
        title={project.heading || slug}
        path={`/projects/${slug}`}
        lng={lng}
      />
      <ProjectsSingleHero {...project} lng={lng} />
      <SingleProjectPhases details={project.details} lng={lng} />
      <SingleProjectTravelMapWrapper {...project} lng={lng} />
      <SingleProjectObjectives objectives={project.objectives} lng={lng} />
      <SingleProjectResults results={project.results} lng={lng} />
      <SingleProjectPartners partnersInformation={project.partnersInformation} lng={lng} />
      <SingleProjectReports {...project} lng={lng} />
      <NewsSingleGallery gallery={project.gallery} />
    </div>
  );
};

export default ProjectServerPage;
