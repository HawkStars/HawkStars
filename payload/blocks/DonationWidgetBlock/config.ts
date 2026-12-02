import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const DonationWidgetBlock: Block = {
  slug: 'donationWidget',
  interfaceName: 'DonationWidgetBlock',
  labels: {
    singular: { en: 'Donation Form', pt: 'Formulário de Doação' },
    plural: { en: 'Donation Form', pt: 'Formulário de Doação' },
  },
  admin: {
    group: BLOCK_GROUPS.fundraising,
  },
  fields: [
    blockPurpose({
      en: 'taking a donation on the page itself (one-off or monthly).',
      pt: 'receber uma doação na própria página (única ou mensal).',
    }),
    SectionID,
  ],
};
