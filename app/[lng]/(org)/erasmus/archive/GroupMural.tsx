import type { StaticImageData } from 'next/image';
import { LuStar, LuX } from 'react-icons/lu';
import { ImageMedia } from '@/payload/components/Media';
import { cn } from '@/lib/utils';
import { getFillerCount, type TileSize } from './mural';

export type MuralPhoto = {
  id: string;
  /** A bundled image, or the URL of a CMS one (then with its dimensions). */
  src: StaticImageData | string;
  width?: number;
  height?: number;
  caption: string;
  size: TileSize;
};

/** Must match getTileSpan in mural.ts. */
const TILE_CLASS: Record<TileSize, string> = {
  portrait: '',
  landscape: 'col-span-2',
  tall: 'col-span-2 row-span-2',
  feature: 'col-span-2 md:col-span-4 md:row-span-2',
};

const TILE_SIZES: Record<TileSize, string> = {
  portrait: '(min-width: 1024px) 17vw, (min-width: 768px) 25vw, 50vw',
  landscape: '(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw',
  tall: '(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw',
  feature: '(min-width: 1024px) 67vw, 100vw',
};

const FILLER_CLASS = [
  'bg-erasmus-gold text-erasmus-blue',
  'bg-erasmus-blue text-erasmus-gold',
  'bg-erasmus-ka1 text-erasmus-dark',
  'bg-erasmus-ka3 text-erasmus-dark',
  'bg-erasmus-jm text-erasmus-dark',
];

type GroupMuralProps = { photos: MuralPhoto[]; closeLabel: string };

/**
 * A wall of group photos in plain CSS: a dense grid whose rows are sized from the container
 * width (`cqw`), and native popovers for the enlarged view, so it ships no JavaScript.
 */
const GroupMural = ({ photos, closeLabel }: GroupMuralProps) => {
  const sizes = photos.map((photo) => photo.size);
  const fillers = {
    base: getFillerCount(sizes, 'base'),
    md: getFillerCount(sizes, 'md'),
    lg: getFillerCount(sizes, 'lg'),
  };
  const maxFillers = Math.max(fillers.base, fillers.md, fillers.lg);

  return (
    <div className='@container'>
      <ul className='grid grid-flow-dense auto-rows-[calc((100cqw-(var(--cols)-1)*var(--gap))/var(--cols)*1.5)] grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-(--gap) [--cols:2] [--gap:0.375rem] md:[--cols:4] lg:[--cols:6] lg:[--gap:0.5rem]'>
        {photos.map((photo) => (
          <MuralTile key={photo.id} photo={photo} closeLabel={closeLabel} />
        ))}
        {Array.from({ length: maxFillers }, (_, i) => (
          <li
            key={`filler-${i}`}
            aria-hidden
            className={cn(
              'items-center justify-center',
              i < fillers.base ? 'flex' : 'hidden',
              i < fillers.md ? 'md:flex' : 'md:hidden',
              i < fillers.lg ? 'lg:flex' : 'lg:hidden',
              FILLER_CLASS[i % FILLER_CLASS.length]
            )}
          >
            <LuStar className='size-1/3 fill-current' />
          </li>
        ))}
      </ul>
    </div>
  );
};

const MuralTile = ({ photo, closeLabel }: { photo: MuralPhoto; closeLabel: string }) => {
  const popoverId = `mural-${photo.id}`;

  return (
    <li data-reveal='scale' className={TILE_CLASS[photo.size]}>
      <button
        type='button'
        popoverTarget={popoverId}
        className='group focus-visible:outline-erasmus-gold relative block size-full cursor-zoom-in overflow-hidden focus-visible:outline-4 focus-visible:-outline-offset-4'
      >
        <ImageMedia
          src={photo.src}
          alt={photo.caption}
          fill
          sizes={TILE_SIZES[photo.size]}
          className='object-cover transition-transform duration-700 group-hover:scale-105 group-focus-visible:scale-105'
        />
        <span
          aria-hidden
          className='from-erasmus-dark/85 absolute inset-x-0 bottom-0 translate-y-2 bg-linear-to-t to-transparent px-4 pt-14 pb-4 text-left text-sm leading-snug font-medium text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100'
        >
          {photo.caption}
        </span>
      </button>

      <div
        id={popoverId}
        popover='auto'
        role='dialog'
        aria-label={photo.caption}
        className='backdrop:bg-erasmus-dark/90 m-auto max-h-none max-w-none scale-95 overflow-visible bg-transparent opacity-0 transition-all transition-discrete duration-300 open:scale-100 open:opacity-100 starting:open:scale-95 starting:open:opacity-0'
      >
        <figure>
          <ImageMedia
            src={photo.src}
            alt={photo.caption}
            width={photo.width}
            height={photo.height}
            sizes='92vw'
            className='h-auto max-h-[82dvh] w-auto max-w-[92vw] rounded-sm'
          />
          <figcaption className='mt-3 max-w-[92vw] text-center text-sm text-white'>
            {photo.caption}
          </figcaption>
        </figure>
        <button
          type='button'
          popoverTarget={popoverId}
          popoverTargetAction='hide'
          aria-label={closeLabel}
          className='bg-erasmus-gold text-erasmus-blue focus-visible:outline-erasmus-gold absolute top-2 right-2 flex size-11 cursor-pointer items-center justify-center rounded-full shadow-lg'
        >
          <LuX aria-hidden className='size-5' />
        </button>
      </div>
    </li>
  );
};

export default GroupMural;
