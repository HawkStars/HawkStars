import { PayloadImageField } from '@/payload/fields/ImageType';
import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  interfaceName: 'MediaBlock',
  admin: {
    group: BLOCK_GROUPS.media,
  },
  fields: [
    blockPurpose(
      {
        en: 'one image on its own, between pieces of text.',
        pt: 'uma imagem sozinha, entre blocos de texto.',
      },
      {
        en: 'Several images? Use “Image Grid” or “Image Carousel”.',
        pt: 'Várias imagens? Use “Grelha de Imagens” ou “Carrossel de Imagens”.',
      }
    ),
    PayloadImageField({ name: 'media', label: 'Média', required: true }),
    SectionID,
  ],
  labels: {
    singular: { en: 'Image', pt: 'Imagem' },
    plural: { en: 'Image', pt: 'Imagem' },
  },
};
