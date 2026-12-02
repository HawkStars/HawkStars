import { cn } from '@/lib/utils';
import { StepsBlock } from '@/payload-types';
import { HawkStarsSection } from '@/components/layout';

// Literal class names: Tailwind's scanner cannot see a class built by interpolation,
// so `lg:grid-cols-${n}` only ever worked because the literal existed in another file.
const stepsColumnClasses: Record<string, string> = {
  '1': 'lg:grid-cols-1',
  '2': 'lg:grid-cols-2',
  '3': 'lg:grid-cols-3',
  '4': 'lg:grid-cols-4',
  '5': 'lg:grid-cols-5',
};

// One tone per `dotColor`, built from design tokens (the old red/yellow were raw Tailwind
// palette colours). Blue keeps the Erasmus palette and serif face because the Erasmus page
// is where it is used; the other tones use the org type scale and warm dividers.
const toneStyles = {
  blue: {
    number: 'text-erasmus-blue/55 font-serif',
    dot: 'bg-erasmus-blue',
    divider: 'border-erasmus-blue/10',
    title: 'font-serif text-lg font-bold',
    body: 'text-erasmus-muted text-sm',
  },
  green: {
    number: 'text-green/70 font-display',
    dot: 'bg-green',
    divider: 'border-bege-dark',
    title: 'text-h3_semibold',
    body: 'text-body_regular text-black/70',
  },
  red: {
    number: 'text-terracotta/80 font-display',
    dot: 'bg-terracotta',
    divider: 'border-bege-dark',
    title: 'text-h3_semibold',
    body: 'text-body_regular text-black/70',
  },
  yellow: {
    // Gold on white is 2:1 — the dot carries the colour; the numeral stays legible.
    number: 'text-black/55 font-display',
    dot: 'bg-gold',
    divider: 'border-bege-dark',
    title: 'text-h3_semibold',
    body: 'text-body_regular text-black/70',
  },
} as const;

const StepsBlockComponent: React.FC<StepsBlock> = ({
  numberOfColumnsPerRow,
  steps,
  dotColor,
  sectionId,
  blockType = 'stepsBlock',
}) => {
  // Green is the org default; blue (Erasmus serif) only when asked for by name.
  const tone = toneStyles[dotColor] ?? toneStyles.green;
  const perRow = Number(numberOfColumnsPerRow ?? '3');

  return (
    <ol
      data-reveal-stagger='up'
      className={cn(
        'grid grid-cols-1 sm:grid-cols-2',
        stepsColumnClasses[numberOfColumnsPerRow ?? '3']
      )}
      id={sectionId || undefined}
      data-block-type={blockType}
    >
      {steps.map((step, i) => (
        <li
          key={step.id || i}
          className={cn(
            'relative isolate px-4 py-8 sm:py-10',
            tone.divider,
            // Dividers follow the grid at each size: stacked → a rule above each step;
            // two up → a rule between the pair and above each new row; one row → rules between.
            i > 0 && 'border-t',
            i === 1 && 'sm:border-t-0',
            i % 2 === 1 && 'sm:border-l',
            'lg:border-t-0 lg:border-l-0',
            i % perRow !== 0 && 'lg:border-l'
          )}
        >
          {/* Step number watermark, painted behind the text (it used to sit on top of long titles
              in narrow columns). The list order already conveys it to screen readers. */}
          <span
            aria-hidden='true'
            className={cn(
              'absolute top-5 right-4 -z-10 text-6xl leading-none font-black select-none sm:top-6 sm:right-6 sm:text-7xl',
              tone.number
            )}
          >
            {String(i + 1).padStart(2, '0')}
          </span>
          <div aria-hidden='true' className={cn('mb-5 h-2.5 w-2.5 rounded-full', tone.dot)} />
          <h3 className={cn('mb-2', tone.title)}>{step.title}</h3>
          <p className={cn('max-w-prose leading-relaxed', tone.body)}>{step.description}</p>
        </li>
      ))}
    </ol>
  );
};

/**
 * The block as placed from the CMS: the bare list sits on the site column inside a
 * section, like every other block. Pages written in code (Erasmus, How to help us)
 * import the bare component and place it in their own section.
 */
export const StepsBlockSection: React.FC<StepsBlock> = (props) => (
  <HawkStarsSection spacing='default' data-blockid='stepsBlock'>
    <StepsBlockComponent {...props} />
  </HawkStarsSection>
);

export default StepsBlockComponent;
