import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const InstagramBlock: Block = {
  slug: 'instagram',
  interfaceName: 'InstagramBlock',
  labels: {
    singular: { en: 'Instagram Block', pt: 'Bloco do Instagram' },
    plural: { en: 'Instagram Blocks', pt: 'Blocos do Instagram' },
  },
  admin: {
    group: BLOCK_GROUPS.media,
  },
  fields: [
    blockPurpose({
      en: 'showing the latest posts from the HawkStars Instagram account. Updates by itself.',
      pt: 'mostrar as publicações mais recentes do Instagram da HawkStars. Atualiza-se sozinho.',
    }),
    {
      name: 'version',
      type: 'select',
      label: { en: 'Version', pt: 'Versão' },
      defaultValue: 'grid',
      options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Widget', value: 'widget' },
      ],
      admin: {
        description: {
          en: 'Pick the version of the Instagram block to display.',
          pt: 'Escolha a versão do bloco do Instagram a exibir.',
        },
      },
    },
    SectionID,
  ],
};
