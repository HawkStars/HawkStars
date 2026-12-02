import type { Block } from 'payload';

import { linkGroup } from '../../fields/linkGroup';
import SectionID from '@/payload/fields/SectionID';
import { PayloadImageField } from '@/payload/fields/ImageType';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const CallToAction: Block = {
  slug: 'cta',
  interfaceName: 'CallToActionBlock',
  admin: {
    group: BLOCK_GROUPS.action,
  },
  fields: [
    blockPurpose(
      {
        en: 'a light card with a title, short text, one or two buttons and a picture — a gentle nudge mid-page.',
        pt: 'um cartão leve com título, texto curto, um ou dois botões e uma imagem — um convite a meio da página.',
      },
      {
        en: 'Closing the page with a strong green band? Use “CTA Banner”.',
        pt: 'Fechar a página com uma faixa verde forte? Use “Banner CTA”.',
      }
    ),
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', pt: 'Título' },
      required: true,
      localized: true,
    },
    { name: 'subtitle', type: 'text', label: { en: 'Subtitle', pt: 'Subtítulo' }, localized: true },
    linkGroup({
      overrides: {
        maxRows: 2,
      },
    }),
    PayloadImageField({ name: 'image', label: 'Image' }),
    SectionID,
  ],
  labels: {
    plural: { en: 'Call to Action Card', pt: 'Cartão de Chamada para Ação' },
    singular: { en: 'Call to Action Card', pt: 'Cartão de Chamada para Ação' },
  },
};
