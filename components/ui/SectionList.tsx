import { cn } from '@/lib/utils';

export type SectionListItem = {
  label: string;
  description?: string;
};

type SectionListProps = {
  items: SectionListItem[];
  sectionId?: string;
  ordered?: boolean;
  className?: string;
  itemClassName?: string;
};

const SectionList = ({
  items,
  sectionId,
  ordered = false,
  className,
  itemClassName,
}: SectionListProps) => {
  const Tag = ordered ? 'ol' : 'ul';

  return (
    <Tag id={sectionId} className={cn('flex flex-col gap-4 lg:gap-5', className)}>
      {items.map((item, index) => (
        // A green rule anchors each item (the old 30% beige rule vanished on white), and the
        // copy uses the warm ink tones of the palette instead of cold greys.
        <li
          key={index}
          className={cn(
            'border-green/25 hover:border-green flex flex-col gap-1 border-l-2 py-0.5 pl-4 transition-colors lg:pl-5',
            itemClassName
          )}
        >
          <span className='text-[1.0625rem] leading-snug font-semibold text-black lg:text-lg'>
            {ordered && (
              <span className='font-display text-green mr-2 font-semibold'>{index + 1}.</span>
            )}
            {item.label}
          </span>
          {item.description && (
            <span className='text-[0.9375rem] leading-relaxed text-pretty text-black/65 lg:text-base'>
              {item.description}
            </span>
          )}
        </li>
      ))}
    </Tag>
  );
};

export default SectionList;
