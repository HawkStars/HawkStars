import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { GalleryLoadingArt } from '@/components/art/layout/GalleryLoading';
import { GlobalVillageLoadingArt } from '@/components/Crowdfunding/GlobalVillageLoading';
import { GamingLoadingArt } from '@/components/gaming/GamingLoading';
import { HawkStarsLoadingArt } from '@/components/layout/HawkStarsLoading';
import { ImageMedia } from '@/payload/components/Media';
import AppProvider from '@/utils/contexts/AppProvider';
import { SEASON_IMAGES } from '@/lib/seasonal/images';
import type { SeasonKey } from '@/lib/seasonal/calendar';

const meta = {
  title: 'Layout/Structure/Page Loading',
  component: HawkStarsLoadingArt,
  // The artwork fills its positioned parent — the whole screen in the app.
  decorators: [
    (Story) => (
      <div className='relative min-h-screen'>
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof HawkStarsLoadingArt>;

export default meta;
type Story = StoryObj<typeof meta>;

const seasonKeys = Object.keys(SEASON_IMAGES) as SeasonKey[];

export const Default: Story = {};

export const Gaming: Story = { render: () => <GamingLoadingArt /> };

export const GlobalVillage: Story = {
  render: () => <GlobalVillageLoadingArt />,
  parameters: { chromatic: { disableSnapshot: true } },
};

export const ArtGallery: Story = {
  render: () => <GalleryLoadingArt />,
  parameters: { chromatic: { disableSnapshot: true } },
};

// The logo scenes and seasonal art animate inside the SVG, so a snapshot would differ on every run.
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
