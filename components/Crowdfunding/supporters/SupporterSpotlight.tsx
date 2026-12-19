'use client';

import { LuChevronLeft, LuChevronRight, LuPause, LuPlay } from 'react-icons/lu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { SPOTLIGHT_MS } from './config';
import SupporterAvatar from './SupporterAvatar';
import type { WallLabels, WallSupporter } from './types';
import { fill } from './utils';

type Props = {
  supporter: WallSupporter;
  index: number;
  total: number;
  playing: boolean;
  labels: WallLabels;
  onPrev: () => void;
  onNext: () => void;
  onToggle: () => void;
  onHoldChange: (held: boolean) => void;
};

/** The big card that cycles through the wall, one supporter at a time. */
const SupporterSpotlight = ({
  supporter,
  index,
  total,
  playing,
  labels,
  onPrev,
  onNext,
  onToggle,
  onHoldChange,
}: Props) => (
  <div
    className='bg-crowdfunding-surface border-crowdfunding-line relative overflow-hidden rounded-xl border'
    onPointerEnter={() => onHoldChange(true)}
    onPointerLeave={() => onHoldChange(false)}
    onFocus={() => onHoldChange(true)}
    onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) onHoldChange(false);
    }}
  >
    <div
      aria-hidden='true'
      className='pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[radial-gradient(circle,var(--color-crowdfunding-glow)_0%,transparent_65%)] opacity-30 blur-2xl'
    />

    <div className='relative flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:items-center sm:gap-8 sm:p-8 sm:text-left'>
      {/* Avatar inside a slowly turning ring of light */}
      <div className='relative flex size-36 shrink-0 items-center justify-center'>
        <span
          aria-hidden='true'
          className='motion-safe:animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent,var(--color-crowdfunding-accent),transparent_40%)] opacity-80'
        />
        <span
          aria-hidden='true'
          className='bg-crowdfunding-surface absolute inset-[3px] rounded-full'
        />
        <div key={supporter.id} className='motion-safe:animate-tile-in relative'>
          <SupporterAvatar supporter={supporter} size={112} />
        </div>
      </div>

      <div className='flex min-w-0 flex-1 flex-col gap-3'>
        <p className='text-eyebrow text-crowdfunding-accent'>{labels.spotlightLabel}</p>
        <p
          key={supporter.id}
          aria-live={playing ? 'off' : 'polite'}
          className='text-h1_semibold motion-safe:animate-rise break-words text-white'
        >
          {supporter.name}
        </p>
        <div className='flex flex-wrap items-center justify-center gap-3 sm:justify-start'>
          <span className='border-crowdfunding-line text-crowdfunding-muted rounded-full border px-3 py-1 text-xs font-medium'>
            {supporter.type === 'entity' ? labels.typeEntity : labels.typePerson}
          </span>
          <span className='text-crowdfunding-muted text-sm tabular-nums'>
            {fill(labels.spotlightPosition, { current: index + 1, total })}
          </span>
        </div>

        <div className='mt-2 flex items-center justify-center gap-2 sm:justify-start'>
          <Button
            variant='crowdfunding-outline'
            size='icon-sm'
            onClick={onPrev}
            aria-label={labels.previous}
          >
            <LuChevronLeft aria-hidden='true' />
          </Button>
          <Button
            variant='crowdfunding-outline'
            size='icon-sm'
            onClick={onToggle}
            aria-label={playing ? labels.pause : labels.play}
          >
            {playing ? <LuPause aria-hidden='true' /> : <LuPlay aria-hidden='true' />}
          </Button>
          <Button
            variant='crowdfunding-outline'
            size='icon-sm'
            onClick={onNext}
            aria-label={labels.next}
          >
            <LuChevronRight aria-hidden='true' />
          </Button>
        </div>
      </div>
    </div>

    {/* Time left on this supporter; restarts on every change via the key */}
    <div className='absolute inset-x-0 bottom-0 h-0.5 bg-white/5'>
      <div
        key={`${supporter.id}-${playing}`}
        className={cn(
          'from-crowdfunding-accent-strong to-crowdfunding-accent h-full origin-left bg-linear-to-r',
          playing ? 'motion-safe:animate-spotlight-bar' : 'scale-x-0'
        )}
        style={{ animationDuration: `${SPOTLIGHT_MS}ms` }}
      />
    </div>
  </div>
);

export default SupporterSpotlight;
