import React from 'react';
import { cn } from '@/lib/utils';
import { getImagePayloadUrl } from '@/lib/image';
import { ImageMedia } from '@/payload/components/Media';
import { WhyHereWhyNowBlock as WhyHereWhyNowBlockProps } from '@/payload-types';
import { HawkStarsSection } from '@/components/layout';
import SectionHeader from '@/components/ui/SectionHeader';

const backgroundStyles = {
  white: 'bg-white text-black',
  bege: 'bg-bege-light text-black',
  green: 'bg-green text-white',
} as const;

const subtitleStyles = {
  white: 'text-black/70',
  bege: 'text-black/70',
  green: 'text-white/85',
} as const;

const badgeStyles = {
  white: 'text-green',
  bege: 'text-green',
  green: 'text-white/85',
} as const;

export const WhyHereWhyNowBlock: React.FC<WhyHereWhyNowBlockProps> = ({
  title,
  subtitle,
  badge,
  background = 'bege',
  challenges = [],
  sectionId,
}) => {
  if (!challenges || challenges.length === 0) {
    return null;
  }

  const bg = (background ?? 'bege') as keyof typeof backgroundStyles;

  return (
    <HawkStarsSection
      spacing='default'
      padding='none'
      cap='none'
      container
      className={cn(backgroundStyles[bg])}
      id={sectionId || undefined}
      data-blockid='whyHereWhyNowBlock'
    >
      {/* Header */}
      {/* Section heading on the section scale (was h1-sized), lead line on the subtitle scale
          and capped at a readable width. */}
      <div className='mb-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between md:mb-12 lg:mb-14'>
        <SectionHeader
          reveal
          title={title}
          subtitle={subtitle}
          variant={bg === 'green' ? 'inverse' : 'green'}
          subtitleClassName={subtitleStyles[bg]}
          className='max-w-3xl'
        />
        {badge && (
          <span className={cn('text-body_semibold shrink-0 italic', badgeStyles[bg])}>{badge}</span>
        )}
      </div>

      {/* Challenges Grid */}
      <div
        data-reveal-stagger='up'
        className={cn(
          // Two up from the smallest phone: one tall column of icon tiles turned four
          // facts into three screens of scrolling.
          'mx-auto grid max-w-6xl gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-10',
          challenges.length === 1 ? 'grid-cols-1' : 'grid-cols-2',
          challenges.length === 3 && 'lg:grid-cols-3',
          challenges.length >= 4 && 'lg:grid-cols-4'
        )}
      >
        {challenges.map((challenge, index) => {
          const img = getImagePayloadUrl(challenge.icon);

          return (
            <div
              key={challenge.id || index}
              className='flex flex-col items-center gap-3 text-center sm:gap-5'
            >
              {/* Icon image with optional highlight value overlay */}
              <div className='relative h-24 w-29 rounded-xl sm:h-32 sm:w-39'>
                {img ? (
                  <ImageMedia
                    src={img.url}
                    alt={img.alt ?? ''}
                    fill
                    className='object-contain'
                    sizes='156px'
                  />
                ) : (
                  <div className='bg-bege-dark mx-auto aspect-square h-full rounded-full' />
                )}
              </div>

              {/* Label */}
              <p className='max-w-56 text-[0.9375rem] leading-snug font-semibold text-balance sm:text-base'>
                {challenge.label}
              </p>
            </div>
          );
        })}
      </div>
    </HawkStarsSection>
  );
};
