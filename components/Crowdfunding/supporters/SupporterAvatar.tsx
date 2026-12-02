import { ImageMedia } from '@/payload/components/Media';
import { cn } from '@/lib/utils';
import { INITIALS_TINTS } from './config';
import type { WallSupporter } from './types';
import { getInitials, hashName } from './utils';

type Props = {
  supporter: Pick<WallSupporter, 'name' | 'logo'>;
  size: number;
  className?: string;
  initialsClassName?: string;
};

/** A supporter's logo on a white disc, or their initials on a campaign-tinted one. */
const SupporterAvatar = ({ supporter, size, className, initialsClassName }: Props) =>
  supporter.logo ? (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-[12%]',
        className
      )}
      style={{ width: size, height: size }}
    >
      <ImageMedia
        resource={supporter.logo}
        alt=''
        width={size}
        height={size}
        sizes={`${size}px`}
        className='size-full object-contain'
      />
    </span>
  ) : (
    <span
      aria-hidden='true'
      className={cn(
        'font-display flex shrink-0 items-center justify-center rounded-full bg-linear-to-br font-semibold',
        INITIALS_TINTS[hashName(supporter.name) % INITIALS_TINTS.length],
        className,
        initialsClassName
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {getInitials(supporter.name)}
    </span>
  );

export default SupporterAvatar;
