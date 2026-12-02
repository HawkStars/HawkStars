'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { LuSearch, LuShuffle, LuPlus } from 'react-icons/lu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Container, CfSection } from '../ui';
import { FILTERS, SPOTLIGHT_MS, TWINKLE_MS } from './config';
import SupporterSpotlight from './SupporterSpotlight';
import SupporterTile from './SupporterTile';
import type { WallLabels, WallSupporter } from './types';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import { type WallFilter, fill, filterSupporters, ghostSlotCount, shuffle } from './utils';

type Props = {
  supporters: WallSupporter[];
  labels: WallLabels;
  /** Where "your name here" sends people: the campaign's rewards section. */
  joinHref: string;
};

/**
 * The interactive Wall of Stars: a spotlight that cycles through every supporter,
 * filters and search, and a glowing board of tiles that twinkle at random.
 * Auto-motion stops for `prefers-reduced-motion` and can be paused by hand (WCAG 2.2.2).
 */
const SupportersWall = ({ supporters, labels, joinHref }: Props) => {
  const reducedMotion = usePrefersReducedMotion();
  const [order, setOrder] = useState(supporters);
  const [filter, setFilter] = useState<WallFilter>('all');
  const [query, setQuery] = useState('');
  const [spotlightId, setSpotlightId] = useState(supporters[0]?.id);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(() => filterSupporters(order, filter, query), [order, filter, query]);
  const spotlightIndex = Math.max(
    0,
    visible.findIndex((supporter) => supporter.id === spotlightId)
  );
  const spotlight = visible[spotlightIndex];
  const playing = !paused && !reducedMotion && visible.length > 1;

  const step = useCallback(
    (delta: number) => {
      if (!visible.length) return;
      const next = (spotlightIndex + delta + visible.length) % visible.length;
      setSpotlightId(visible[next].id);
    },
    [visible, spotlightIndex]
  );

  // Spotlight rotation. Restarts whenever the spotlight changes, so a manual pick gets a full turn.
  useEffect(() => {
    if (!playing || held) return;
    const timer = window.setTimeout(() => step(1), SPOTLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [playing, held, step]);

  // Random twinkles across the board. Done on the DOM directly so the grid never re-renders for it.
  useEffect(() => {
    if (reducedMotion) return;
    const board = boardRef.current;
    if (!board) return;
    const timer = window.setInterval(() => {
      const tiles = board.querySelectorAll<HTMLElement>('[data-tile]');
      if (!tiles.length) return;
      const tile = tiles[Math.floor(Math.random() * tiles.length)];
      tile.dataset.twinkle = '';
      window.setTimeout(() => delete tile.dataset.twinkle, 1400);
    }, TWINKLE_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  // Cursor-following light that shows through the seams of the board.
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const board = boardRef.current;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    board.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    board.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  const isUnfiltered = filter === 'all' && !query;
  const ghosts = isUnfiltered ? ghostSlotCount(visible.length) : 0;

  if (!supporters.length) {
    return (
      <CfSection>
        <Container className='flex flex-col items-center gap-6 text-center'>
          <p className='text-h2_light text-crowdfunding-muted max-w-xl'>{labels.empty}</p>
          <Button asChild variant='crowdfunding' size='lg'>
            <Link href={joinHref}>{labels.cta}</Link>
          </Button>
        </Container>
      </CfSection>
    );
  }

  return (
    <CfSection className='pt-0 lg:pt-0'>
      <Container className='flex flex-col gap-10'>
        {spotlight && (
          <SupporterSpotlight
            supporter={spotlight}
            index={spotlightIndex}
            total={visible.length}
            playing={playing}
            labels={labels}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            onToggle={() => setPaused((value) => !value)}
            onHoldChange={setHeld}
          />
        )}

        {/* Controls */}
        <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
          <div
            role='group'
            aria-label={labels.filterLabel}
            className='bg-crowdfunding-surface border-crowdfunding-line flex w-full rounded-full border p-1 sm:w-auto'
          >
            {FILTERS.map(({ value, labelKey }) => (
              <button
                key={value}
                type='button'
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  'flex-1 cursor-pointer rounded-full px-5 py-2 text-sm font-medium whitespace-nowrap transition-colors sm:flex-none',
                  'focus-visible:ring-crowdfunding-accent focus-visible:ring-2 focus-visible:outline-none',
                  filter === value
                    ? 'bg-crowdfunding-accent-strong text-white'
                    : 'text-crowdfunding-muted hover:text-white'
                )}
              >
                {labels[labelKey]}
              </button>
            ))}
          </div>

          <div className='flex w-full items-center gap-3 lg:w-auto'>
            <label className='bg-crowdfunding-surface border-crowdfunding-line focus-within:border-crowdfunding-accent flex flex-1 items-center gap-2 rounded-full border px-4 py-2 transition-colors lg:w-72'>
              <LuSearch aria-hidden='true' className='text-crowdfunding-muted shrink-0' />
              <span className='sr-only'>{labels.searchLabel}</span>
              <input
                type='search'
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.searchPlaceholder}
                className='placeholder:text-crowdfunding-muted/70 w-full bg-transparent text-sm text-white outline-none'
              />
            </label>
            <Button
              variant='crowdfunding-outline'
              onClick={() => setOrder((current) => shuffle(current))}
              className='shrink-0'
            >
              <LuShuffle aria-hidden='true' />
              <span className='max-sm:sr-only'>{labels.shuffle}</span>
            </Button>
          </div>
        </div>

        <p role='status' className='text-crowdfunding-muted -mt-6 text-sm'>
          {visible.length
            ? fill(labels.showing, { count: visible.length })
            : fill(labels.noResults, { query })}
        </p>

        {/* The board: tiles on a 1px-gap grid; the seams catch the cursor's light */}
        {(visible.length > 0 || ghosts > 0) && (
          <div
            ref={boardRef}
            onPointerMove={handlePointerMove}
            className='group/board bg-crowdfunding-line relative overflow-hidden rounded-xl p-px'
          >
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--mx,50%)_var(--my,50%),var(--color-crowdfunding-glow),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover/board:opacity-100'
            />
            <ul
              aria-label={labels.gridLabel}
              className='relative grid grid-cols-2 gap-px overflow-hidden rounded-[calc(var(--radius-xl)-1px)] sm:grid-cols-3 lg:grid-cols-6'
            >
              {visible.map((supporter, index) => (
                <SupporterTile
                  key={supporter.id}
                  supporter={supporter}
                  order={index}
                  active={supporter.id === spotlight?.id}
                  labels={labels}
                  onSelect={() => setSpotlightId(supporter.id)}
                />
              ))}

              {Array.from({ length: ghosts }, (_, index) => (
                <li
                  key={`ghost-${index}`}
                  aria-hidden={index > 0}
                  className='bg-crowdfunding-surface-alt relative'
                >
                  <Link
                    href={joinHref}
                    tabIndex={index > 0 ? -1 : undefined}
                    className='group/ghost text-crowdfunding-muted hover:text-crowdfunding-accent focus-visible:ring-crowdfunding-accent flex size-full min-h-40 flex-col items-center justify-center gap-3 p-4 text-center transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset'
                  >
                    <span className='group-hover/ghost:border-crowdfunding-accent flex size-14 items-center justify-center rounded-full border border-dashed border-white/20 transition-[border-color,transform] duration-300 group-hover/ghost:scale-110'>
                      <LuPlus aria-hidden='true' />
                    </span>
                    <span className='text-sm font-medium'>{labels.ghost}</span>
                    <span className='sr-only'>— {labels.ghostCta}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className='flex flex-col items-center gap-4 pt-4 text-center'>
          <Button asChild variant='crowdfunding' size='xl'>
            <Link href={joinHref}>{labels.ghostCta}</Link>
          </Button>
        </div>
      </Container>
    </CfSection>
  );
};

export default SupportersWall;
