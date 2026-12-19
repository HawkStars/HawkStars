import { FiArrowUpRight as ArrowUpRight } from 'react-icons/fi';

import type { ImageType, Initiative } from '@/payload-types';
import { ImageMedia } from '@/payload/components/Media';
import { Button } from '@/components/ui/button';
import { getImagePayloadUrl } from '@/lib/image';
import { cn } from '@/lib/utils';

export type InitiativeCardData = Pick<
  Initiative,
  'id' | 'title' | 'description' | 'url' | 'mainImage' | 'images'
>;

type InitiativeCardProps = {
  initiative: InitiativeCardData;
  /** Puts the image on the right, so consecutive rows alternate. */
  reverse?: boolean;
  labels: { visit: string; newTab: string; imageAlt: string };
};

/** The image when it resolves to a URL, with the alt text editors gave it (if any). */
const resolveImage = (image: ImageType | null | undefined) => {
  const resolved = image ? getImagePayloadUrl(image) : undefined;
  return image && resolved?.url ? { image, alt: resolved.alt } : undefined;
};

const hostOf = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const InitiativeCard = ({ initiative, reverse = false, labels }: InitiativeCardProps) => {
  const { title, description, url, mainImage, images } = initiative;
  const cover = resolveImage(mainImage);
  const extraImages = (images ?? []).flatMap(({ image, id }, index) => {
    const resolved = resolveImage(image);
    return resolved ? [{ key: id ?? String(index), ...resolved }] : [];
  });

  return (
    <article className='grid items-center gap-8 lg:grid-cols-2 lg:gap-14'>
      <div className={cn('flex flex-col gap-3', reverse && 'lg:order-2')}>
        {cover && (
          <a
            href={url}
            target='_blank'
            rel='noopener noreferrer'
            tabIndex={-1}
            aria-hidden='true'
            className='bg-bege-dark group relative block aspect-16/10 overflow-hidden rounded-xl shadow-sm'
          >
            <ImageMedia
              resource={cover.image}
              alt={cover.alt || labels.imageAlt}
              fill
              sizes='(min-width: 1024px) 50vw, 100vw'
              className='object-cover transition-transform duration-500 group-hover:scale-[1.03]'
            />
          </a>
        )}
        {extraImages.length > 0 && (
          <ul className='grid grid-cols-4 gap-3'>
            {extraImages.slice(0, 4).map(({ key, image, alt }) => (
              <li key={key} className='bg-bege-dark relative aspect-4/3 overflow-hidden rounded-lg'>
                <ImageMedia
                  resource={image}
                  alt={alt || labels.imageAlt}
                  fill
                  sizes='(min-width: 1024px) 12vw, 25vw'
                  className='object-cover'
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className='flex flex-col items-start gap-5'>
        <p className='text-eyebrow text-green'>{hostOf(url)}</p>
        <h2 className='text-h2_bold text-ink text-balance'>{title}</h2>
        <p className='text-body_regular whitespace-pre-line text-black/75'>{description}</p>
        <Button asChild size='lg'>
          <a href={url} target='_blank' rel='noopener noreferrer'>
            {labels.visit}
            <ArrowUpRight aria-hidden='true' />
            <span className='sr-only'>{labels.newTab}</span>
          </a>
        </Button>
      </div>
    </article>
  );
};

export default InitiativeCard;
