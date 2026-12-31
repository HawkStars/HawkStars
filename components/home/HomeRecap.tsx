import Link from 'next/link';
import { LuArrowRight } from 'react-icons/lu';
import { HawkStarsSection } from '@/components/layout';
import SectionHeader from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/button';
import { ImageMedia } from '@/payload/components/Media';
import { SITE_GET_URLS, transformUrl } from '@/utils/paths';
import { recapImage, recapMoments, recapStats } from './config';
import { CountUp, Reveal } from '@/components/ui/motion';
import type { HomeSectionProps } from './types';

/** The year in review, first thing after the hero: four figures and nine dated moments. */
export const HomeRecap = ({ t, lng }: HomeSectionProps) => (
  <HawkStarsSection id='recap' spacing='loose' className='bg-bege-light scroll-mt-20'>
    <div className='grid items-center gap-10 lg:grid-cols-2 lg:gap-20'>
      <Reveal>
        <SectionHeader
          eyebrow={t('recap.eyebrow')}
          title={t('recap.title')}
          subtitle={t('recap.description')}
        />
        <dl className='mt-10 grid grid-cols-2 gap-x-6 gap-y-8'>
          {recapStats.map(({ key, value, unit }) => (
            <div key={key} className='flex flex-col-reverse justify-end gap-1'>
              <dt className='text-sm leading-snug text-black/70'>{t(`recap.stats.${key}`)}</dt>
              <dd className='text-h1_semibold text-green'>
                <CountUp value={value} locale={lng} />
                {unit && <span className='ml-1 text-[0.55em]'>{unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <Reveal from='right' className='relative aspect-3/2 overflow-hidden rounded-xl shadow-md'>
        <ImageMedia
          src={recapImage}
          alt={t('recap.image_alt')}
          fill
          sizes='(min-width: 1024px) 50vw, 100vw'
          className='object-cover'
        />
      </Reveal>
    </div>

    <ol className='mt-16 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3'>
      {recapMoments.map(({ key, path }, i) => (
        <Reveal
          as='li'
          key={key}
          delay={(i % 3) * 120}
          className='border-green/20 flex flex-col border-t-2 pt-5'
        >
          <p className='text-terracotta-dark text-sm font-semibold'>
            {t(`recap.moments.${key}.date`)}
          </p>
          <h3 className='text-h3_semibold text-green mt-1'>
            {path ? (
              <Link href={transformUrl(lng, path)} className='underline-offset-4 hover:underline'>
                {t(`recap.moments.${key}.title`)}
              </Link>
            ) : (
              t(`recap.moments.${key}.title`)
            )}
          </h3>
          <p className='mt-2 text-sm leading-relaxed text-black/70'>
            {t(`recap.moments.${key}.description`)}
          </p>
        </Reveal>
      ))}
    </ol>

    <Reveal className='mt-12'>
      <Button asChild variant='outline' size='lg' className='group'>
        <Link href={transformUrl(lng, SITE_GET_URLS.news)}>
          {t('recap.cta')}
          <LuArrowRight className='transition-transform group-hover:translate-x-1' />
        </Link>
      </Button>
    </Reveal>
  </HawkStarsSection>
);
