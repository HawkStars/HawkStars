import { cn } from '@/lib/utils';
import { MAX_STAGGER_MS, STAGGER_STEP_MS } from './config';
import SupporterAvatar from './SupporterAvatar';
import type { WallLabels, WallSupporter } from './types';

type Props = {
  supporter: WallSupporter;
  order: number;
  active: boolean;
  labels: Pick<WallLabels, 'typeEntity' | 'typePerson'>;
  onSelect: () => void;
};

/** One cell of the wall. Clicking it puts that supporter in the spotlight. */
const SupporterTile = ({ supporter, order, active, labels, onSelect }: Props) => (
  // The cell keeps its surface from the first frame (so the board's seams never show
  // through as grey blocks); only its content animates in.
  <li data-tile className='group/tile bg-crowdfunding-surface relative'>
    <button
      type='button'
      onClick={onSelect}
      aria-pressed={active}
      style={{ animationDelay: `${Math.min(order * STAGGER_STEP_MS, MAX_STAGGER_MS)}ms` }}
      className={cn(
        'motion-safe:animate-tile-in relative flex size-full min-h-40 cursor-pointer flex-col items-center justify-center gap-3 p-4 text-center',
        'transition-colors duration-300 hover:bg-white/[0.04] focus-visible:outline-none',
        'focus-visible:ring-crowdfunding-accent focus-visible:ring-2 focus-visible:ring-inset',
        active && 'ring-crowdfunding-accent bg-crowdfunding-accent/[0.07] ring-2 ring-inset'
      )}
    >
      {/* Twinkle: lit by SupportersWall toggling data-twinkle on the <li> */}
      <span
        aria-hidden='true'
        className='text-crowdfunding-accent group-data-twinkle/tile:motion-safe:animate-star-pop absolute top-2.5 right-3 text-xs opacity-0'
      >
        ✦
      </span>

      <SupporterAvatar
        supporter={supporter}
        size={56}
        className={cn(
          'transition-[transform,box-shadow] duration-500 group-hover/tile:scale-110',
          'group-data-twinkle/tile:shadow-[0_0_24px_-2px_var(--color-crowdfunding-glow)]',
          active && 'shadow-[0_0_28px_-2px_var(--color-crowdfunding-glow)]'
        )}
      />
      <span className='line-clamp-2 text-sm leading-snug font-medium break-words text-white'>
        {supporter.name}
      </span>
      <span className='text-crowdfunding-muted text-[0.75rem]'>
        {supporter.type === 'entity' ? labels.typeEntity : labels.typePerson}
      </span>
    </button>
  </li>
);

export default SupporterTile;
