import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageLoading } from '@/components/layout';
import { ImageMedia } from '@/payload/components/Media';
import AppProvider from '@/utils/contexts/AppProvider';
import { SEASON_IMAGES } from '@/lib/seasonal/images';
import type { SeasonKey } from '@/lib/seasonal/calendar';

const meta = {
  title: 'Layout/Structure/Page Loading',
  component: PageLoading,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof PageLoading>;

export default meta;
type Story = StoryObj<typeof meta>;

const seasonKeys = Object.keys(SEASON_IMAGES) as SeasonKey[];

export const Default: Story = {};

export const OnBegeBackground: Story = {
  decorators: [
    (Story) => (
      <div className='bg-bege-light'>
        <Story />
      </div>
    ),
  ],
};

// The seasonal art animates inside the SVG, so a snapshot would differ on every run.
export const Seasonal: Story = {
  parameters: { chromatic: { disableSnapshot: true } },
  decorators: [
    (Story) => (
      <AppProvider lng='pt' season={{ key: 'natal', ...SEASON_IMAGES.natal }}>
        <Story />
      </AppProvider>
    ),
  ],
};

/** Every season's navbar logo next to its loading scene. */
export const AllSeasons: Story = {
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <ul className='grid grid-cols-2 gap-6 p-6 md:grid-cols-4'>
      {seasonKeys.map((key) => (
        <li key={key} className='flex flex-col gap-2'>
          <div className='flex items-center gap-2'>
            <ImageMedia src={SEASON_IMAGES[key].logo} alt='' className='size-14' />
            <span className='text-sm'>{key}</span>
          </div>
          <ImageMedia src={SEASON_IMAGES[key].loading} alt='' className='w-full rounded-3xl' />
        </li>
      ))}
    </ul>
  ),
};
