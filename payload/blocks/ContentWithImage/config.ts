import type { Block } from 'payload';

import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import SectionID from '@/payload/fields/SectionID';
import { PayloadImageField } from '@/payload/fields/ImageType';
import { SectionListBlock } from '../SectionListBlock/config';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const ContentWithImage: Block = {
  slug: 'contentWithImage',
  interfaceName: 'ContentWithImageBlock',
  admin: {
    group: BLOCK_GROUPS.text,
  },
  fields: [
    blockPurpose({
      en: 'a title and formatted text beside one image — the workhorse for “who we are”, “our mission” and similar sections.',
      pt: 'um título e texto formatado ao lado de uma imagem — o bloco base para “quem somos”, “missão” e afins.',
    }),
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', pt: 'Título' },
      required: true,
      localized: true,
    },
    {
      name: 'description',
      type: 'richText',
      label: { en: 'Description', pt: 'Descrição' },
      localized: true,
      editor: lexicalEditor({
        features: ({ rootFeatures }) => [
          ...rootFeatures,
          BlocksFeature({
            blocks: [SectionListBlock],
            inlineBlocks: [],
          }),
        ],
      }),
      required: true,
    },
    PayloadImageField({ name: 'image', label: 'Image', required: true }),
    {
      name: 'imagePosition',
      type: 'select',
      label: { en: 'Image Position', pt: 'Posição da Imagem' },
      options: [
        {
          label: { en: 'Left', pt: 'Esquerda' },
          value: 'left',
        },
        {
          label: { en: 'Right', pt: 'Direita' },
          value: 'right',
        },
      ],
      defaultValue: 'right',
      admin: {
        description: {
          en: 'Position of the image relative to the content',
          pt: 'Posição da imagem relativamente ao conteúdo',
        },
      },
    },
    SectionID,
  ],
  labels: {
    plural: { en: 'Content with Image', pt: 'Conteúdo com Imagem' },
    singular: { en: 'Content with Image', pt: 'Conteúdo com Imagem' },
  },
};
