import { PayloadImageField } from '@/payload/fields/ImageType';
import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const ImageComparisonSliderBlock: Block = {
  slug: 'imageComparisonSlider',
  interfaceName: 'ImageComparisonSliderBlock',
  admin: {
    group: BLOCK_GROUPS.media,
  },
  fields: [
    blockPurpose({
      en: 'showing a transformation: drag between a “before” and an “after” photo of the same place.',
      pt: 'mostrar uma transformação: arrastar entre a fotografia “antes” e “depois” do mesmo lugar.',
    }),
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', pt: 'Título' },
      localized: true,
    },
    PayloadImageField({
      label: 'Before Image',
      name: 'beforeImage',
      required: true,
      description: { en: 'Image shown on the left side', pt: 'Imagem mostrada no lado esquerdo' },
    }),
    PayloadImageField({
      label: 'After Image',
      name: 'afterImage',
      required: true,
      description: { en: 'Image shown on the right side', pt: 'Imagem mostrada no lado direito' },
    }),
    {
      name: 'beforeLabel',
      type: 'text',
      label: { en: 'Before Label', pt: 'Rótulo Antes' },
      localized: true,
      admin: {
        description: { en: 'Label for the before image', pt: 'Rótulo para a imagem "antes"' },
      },
      required: false,
    },
    {
      name: 'afterLabel',
      type: 'text',
      label: { en: 'After Label', pt: 'Rótulo Depois' },
      localized: true,
      admin: {
        description: { en: 'Label for the after image', pt: 'Rótulo para a imagem "depois"' },
      },
      required: false,
    },
    SectionID,
  ],
  labels: {
    plural: { en: 'Before / After Slider', pt: 'Comparador Antes / Depois' },
    singular: { en: 'Before / After Slider', pt: 'Comparador Antes / Depois' },
  },
};
