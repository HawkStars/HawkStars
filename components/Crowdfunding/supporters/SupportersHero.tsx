import Link from 'next/link';
import { LuArrowLeft } from 'react-icons/lu';
import { Button } from '@/components/ui/button';
import { CountUp } from '@/components/ui/motion';
import { Container, Glow, Highlight, SectionEyebrow } from '../ui';
import { CONSTELLATION } from './config';
import SupporterAvatar from './SupporterAvatar';
import type { WallLabels, WallSupporter } from './types';

type Props = {
  supporters: WallSupporter[];
  labels: WallLabels;
  lng: string;
  joinHref: string;
  campaignHref: string;
};

/** Page header: headline, live counts and a floating constellation of the first supporters. */
const SupportersHero = ({ supporters, labels, lng, joinHref, campaignHref }: Props) => {
  const entities = supporters.filter((supporter) => supporter.type === 'entity').length;
  const stats = [
    { label: labels.statsTotal, value: supporters.length },
    { label: labels.statsEntities, value: entities },
    { label: labels.statsPeople, value: supporters.length - entities },
  ];
  const stars = supporters.slice(0, CONSTELLATION.length);

  return (
    <section className='bg-crowdfunding-bg relative overflow-hidden py-16 lg:py-24'>
      {/* Starfield */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle,var(--color-crowdfunding-muted)_1px,transparent_1.5px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)] bg-[size:32px_32px] opacity-25'
      />
      <Glow className='-top-40 -left-40 size-[520px]' />
      <Glow className='-right-32 bottom-0 size-[420px] opacity-25' />

      <Container className='grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]'>
        <div className='flex flex-col gap-6'>
          <Link
            href={campaignHref}
            className='text-crowdfunding-muted flex w-fit items-center gap-2 text-sm transition-colors hover:text-white'
          >
            <LuArrowLeft aria-hidden='true' />
            {labels.back}
          </Link>
          <SectionEyebrow className='motion-safe:animate-rise'>{labels.eyebrow}</SectionEyebrow>
          <h1 className='text-display motion-safe:animate-rise text-white'>
            {labels.titlePrefix} <Highlight>{labels.titleHighlight}</Highlight> {labels.titleSuffix}
          </h1>
          <p className='text-crowdfunding-muted max-w-xl text-lg leading-relaxed'>
            {labels.description}
          </p>

          <dl className='border-crowdfunding-line mt-2 grid max-w-lg grid-cols-3 divide-x divide-white/10 border-y py-5'>
            {stats.map((stat) => (
              <div key={stat.label} className='flex flex-col gap-1 px-4 first:pl-0'>
                <dt className='text-crowdfunding-muted order-2 text-xs sm:text-sm'>{stat.label}</dt>
                <dd className='font-display text-crowdfunding-accent order-1 text-4xl font-semibold lg:text-5xl'>
                  <CountUp value={stat.value} locale={lng} />
                </dd>
              </div>
            ))}
          </dl>

          <div>
            <Button asChild variant='crowdfunding' size='xl'>
              <Link href={joinHref}>{labels.cta}</Link>
            </Button>
          </div>
        </div>

        {/* Constellation of the first supporters, desktop only */}
        {stars.length > 0 && (
          <div
            aria-hidden='true'
            className='relative hidden aspect-square w-full max-w-md justify-self-center lg:block'
          >
            <svg
              className='absolute inset-0 size-full'
              viewBox='0 0 100 100'
              preserveAspectRatio='none'
            >
              {stars.slice(1).map((_, index) => (
                <line
                  key={index}
                  x1={CONSTELLATION[0].x}
                  y1={CONSTELLATION[0].y}
                  x2={CONSTELLATION[index + 1].x}
                  y2={CONSTELLATION[index + 1].y}
                  className='stroke-crowdfunding-accent/30'
                  strokeWidth='1'
                  strokeDasharray='1 1.5'
                  vectorEffect='non-scaling-stroke'
                />
              ))}
            </svg>
            {stars.map((supporter, index) => {
              const point = CONSTELLATION[index];
              return (
                <div
                  key={supporter.id}
                  className='motion-safe:animate-float absolute -translate-x-1/2 -translate-y-1/2'
                  style={{
                    left: `${point.x}%`,
                    top: `${point.y}%`,
                    animationDelay: `${index * -1.1}s`,
                  }}
                >
                  <SupporterAvatar
                    supporter={supporter}
                    size={point.size}
                    className='ring-crowdfunding-bg shadow-[0_0_40px_-6px_var(--color-crowdfunding-glow)] ring-4'
                  />
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
};

export default SupportersHero;
