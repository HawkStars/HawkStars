import { Metadata } from 'next';
import Link from 'next/link';
import { HawkStarsSection } from '@/components/layout';
import { PageBreadcrumbJsonLd } from '@/components/seo/JsonLd';
import NavbarVariant from '@/components/navbar/NavbarVariant';
import { SectionEyebrow } from '@/components/ui/SectionHeader';
import { getServerTranslation } from '@/i18n';
import { Language } from '@/i18n/settings';
import { getMediaBySection } from '@/lib/payload/queries/media';
import { getMetadataPageInfo } from '@/utils/metadata';
import { SITE_GET_URLS, transformUrl } from '@/utils/paths';
import { LanguagePageProps } from '../../types';
import { archivePhotos, MURAL_MEDIA_SECTION } from './config';
import GroupMural, { type MuralPhoto } from './GroupMural';
import { getSizeFromDimensions } from './mural';

export async function generateMetadata(props: LanguagePageProps): Promise<Metadata> {
  const { lng } = await props.params;
  return getMetadataPageInfo(lng as Language, 'erasmus_archive');
}

const ErasmusArchivePage = async (props: LanguagePageProps) => {
  const { lng } = await props.params;
  const [{ t }, cmsPhotos] = await Promise.all([
    getServerTranslation(lng as Language, 'erasmus-archive'),
    getMediaBySection(MURAL_MEDIA_SECTION),
  ]);

  const photos: MuralPhoto[] = [
    ...cmsPhotos.map((photo) => ({
      id: photo.id,
      src: photo.url,
      width: photo.width,
      height: photo.height,
      caption: photo.alt,
      size: getSizeFromDimensions(photo.width, photo.height),
    })),
    ...archivePhotos.map(({ image, captionKey, size }) => ({
      id: captionKey,
      src: image,
      caption: t(captionKey),
      size,
    })),
  ];

  return (
    <HawkStarsSection padding='none' cap='none' className='bg-erasmus-dark flex-col'>
      <PageBreadcrumbJsonLd
        section='erasmus'
        title={t('breadcrumb_current')}
        path={SITE_GET_URLS.erasmus_archive}
        lng={lng}
      />
      <NavbarVariant variant='erasmus' />

      <header className='bg-erasmus-blue relative overflow-hidden px-4 pt-24 pb-16 sm:px-6 lg:px-8 lg:pb-20'>
        <div className='absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_40%,rgba(255,204,0,0.08)_0%,transparent_70%)]' />
        <div className='relative mx-auto w-full max-w-6xl'>
          <nav className='mb-12 flex items-center gap-2 text-xs text-white/70'>
            <Link
              href={transformUrl(lng, SITE_GET_URLS.erasmus)}
              className='hover:text-erasmus-gold transition-colors'
            >
              {t('breadcrumb_erasmus')}
            </Link>
            <span aria-hidden>›</span>
            <span className='text-erasmus-gold font-semibold'>{t('breadcrumb_current')}</span>
          </nav>
          <SectionEyebrow label={t('hero_eyebrow')} variant='gold' />
          <h1 className='mb-6 max-w-4xl font-serif text-[clamp(2.5rem,6vw,5rem)] leading-none font-black text-white'>
            {t('hero_title_pre')}{' '}
            <em className='text-erasmus-gold whitespace-nowrap italic'>{t('hero_title_em')}</em>
          </h1>
          <p className='max-w-140 text-lg leading-relaxed font-light text-white/70'>
            {t('hero_description')}
          </p>
        </div>
      </header>

      <section
        aria-label={t('mural_label')}
        className='mx-auto w-full max-w-screen-2xl p-1.5 lg:p-2'
      >
        <GroupMural photos={photos} closeLabel={t('close')} />
      </section>

      <section className='bg-erasmus-gold px-4 py-20 text-center'>
        <h2 className='text-erasmus-blue mb-4 font-serif text-[clamp(2rem,5vw,3.5rem)] font-black'>
          {t('cta_title')}
        </h2>
        <p className='text-erasmus-blue mx-auto mb-10 max-w-120 text-base leading-relaxed'>
          {t('cta_description')}
        </p>
        <Link
          href={transformUrl(lng, SITE_GET_URLS.erasmus_join)}
          className='bg-erasmus-blue text-erasmus-gold inline-flex items-center gap-2 rounded-sm px-8 py-3.5 text-sm font-semibold tracking-wide transition-transform hover:-translate-y-0.5 hover:shadow-lg'
        >
          {t('cta_button')} →
        </Link>
      </section>
    </HawkStarsSection>
  );
};

export default ErasmusArchivePage;
