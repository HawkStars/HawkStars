import { NavbarLogo } from '@/components/navbar/NavbarLogo';
import { SEASON_IMAGES } from '@/lib/seasonal/images';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';

const meta = {
  title: 'Layout/Header/Navbar Logo',
  component: NavbarLogo,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { season: null, alt: 'Hawk Stars', size: 56, className: 'size-14' },
} satisfies Meta<typeof NavbarLogo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Turn on "reduce motion" in the OS to see the regular mark come back. */
export const Seasonal: Story = {
  args: { season: { key: 'natal', ...SEASON_IMAGES.natal } },
  // The art animates inside the SVG, so a snapshot would differ on every run.
  parameters: { chromatic: { disableSnapshot: true } },
};
