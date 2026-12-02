import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { OfferCatalogBlock } from './Component';

const meta: Meta<typeof OfferCatalogBlock> = {
  title: 'Blocks/Fundraising/Offer Catalog',
  component: OfferCatalogBlock,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    background: { control: 'select', options: ['white', 'bege', 'green'] },
  },
};

export default meta;
type Story = StoryObj<typeof OfferCatalogBlock>;

export const Default: Story = {
  args: {
    title: 'Deixa a tua marca no Global Village',
    subtitle: 'Recompensas para quem ajuda a construir o centro.',
    background: 'white',
    groups: [
      {
        id: 'g1',
        groupLabel: 'Nomes no edifício',
        items: [
          {
            id: 'i1',
            name: 'Tijolo na Parede de Apoiantes',
            description: 'O teu nome gravado num tijolo da parede de entrada.',
            price: '50 €',
          },
          {
            id: 'i2',
            name: 'Nome de uma sala',
            description: 'Uma das salas de formação passa a ter o teu nome ou o da tua empresa.',
            price: 'Desde 2 500 €',
            badge: 'Limitado',
          },
        ],
      },
      {
        id: 'g2',
        groupLabel: 'Experiências',
        items: [
          {
            id: 'i3',
            name: 'Visita guiada a Pinhel',
            description: 'Um dia com a equipa pelo centro histórico e pelo futuro edifício.',
            price: '550 € / com alojamento 770 €',
          },
        ],
      },
    ],
    id: '1',
    blockName: 'OfferCatalog',
    blockType: 'offerCatalog',
  },
};

export const Green: Story = { args: { ...Default.args, background: 'green' } };
