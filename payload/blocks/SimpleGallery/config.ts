import { PayloadImageField } from '@/payload/fields/ImageType';
import SectionID from '@/payload/fields/SectionID';
import { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

const SimpleGallery: Block = {
  slug: 'simpleGallery',
  interfaceName: 'SimpleGallery',
  labels: {
    singular: { en: 'Image Carousel', pt: 'Carrossel de Imagens' },
    plural: { en: 'Image Carousel', pt: 'Carrossel de Imagens' },
  },
  admin: {
    group: BLOCK_GROUPS.media,
  },
  fields: [
    blockPurpose(
      {
        en: 'a row of photos visitors swipe through, with a title and short intro.',
        pt: 'uma fila de fotografias para deslizar, com título e introdução curta.',
      },
      {
        en: 'A single large photo at a time with captions? Use “Image Showcase”.',
        pt: 'Uma fotografia grande de cada vez, com legendas? Use “Montra de Imagens”.',
      }
    ),
    {
      name: 'title',
      type: 'text',
      label: { en: 'Gallery Title', pt: 'Título da Galeria' },
      required: false,
      localized: true,
    },
    {
      name: 'description',
      type: 'textarea',
      label: { en: 'Gallery Description', pt: 'Descrição da Galeria' },
      required: false,
      localized: true,
    },
    {
      name: 'images',
      type: 'array',
      label: { en: 'Images', pt: 'Imagens' },
      required: true,
      fields: [PayloadImageField({ label: 'Image', name: 'image' })],
      interfaceName: 'SimpleGalleryBlockImage',
      admin: {
        components: {
          RowLabel: '@/payload/components/admin/GenericArrayRowLabel',
        },
      },
    },
    SectionID,
  ],
};

export default SimpleGallery;
