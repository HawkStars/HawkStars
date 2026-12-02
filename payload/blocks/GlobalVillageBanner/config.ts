import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const GlobalVillageBannerBlock: Block = {
  slug: 'globalVillageBanner',
  interfaceName: 'GlobalVillageBannerBlock',
  labels: {
    singular: { en: 'Global Village Banner', pt: 'Banner da Aldeia Global' },
    plural: { en: 'Global Village Banners', pt: 'Banners da Aldeia Global' },
  },
  admin: {
    group: BLOCK_GROUPS.globalVillage,
  },
  fields: [
    blockPurpose({
      en: 'Global Village pages only: a one-line green banner with the campaign message.',
      pt: 'só para páginas Global Village: uma faixa verde de uma linha com a mensagem da campanha.',
    }),
    {
      name: 'text',
      type: 'textarea',
      label: { en: 'Banner Text', pt: 'Texto do Banner' },
      required: true,
      localized: true,
    },
    SectionID,
  ],
};
