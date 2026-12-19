import { PayloadImageField } from '@/payload/fields/ImageType';
import { linkGroup } from '@/payload/fields/linkGroup';
import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const CTABannerBlock: Block = {
  slug: 'ctaBanner',
  interfaceName: 'CTABannerBlock',
  admin: {
    group: BLOCK_GROUPS.action,
  },
  fields: [
    blockPurpose({
      en: 'the main call to action of a page — a bold green (or photo) band with a title and up to two buttons. Usually the last block.',
      pt: 'a principal chamada para ação da página — uma faixa verde (ou com fotografia) com título e até dois botões. Normalmente o último bloco.',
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
      type: 'textarea',
      label: { en: 'Description', pt: 'Descrição' },
      localized: true,
    },
    linkGroup({
      overrides: {
        maxRows: 2,
      },
    }),
    {
      name: 'variant',
      type: 'select',
      label: { en: 'Variant', pt: 'Variante' },
      options: [
        { label: { en: 'Centered', pt: 'Centrado' }, value: 'centered' },
        { label: { en: 'Split', pt: 'Dividido' }, value: 'split' },
        { label: { en: 'Image Background', pt: 'Fundo com Imagem' }, value: 'image-bg' },
      ],
      defaultValue: 'centered',
    },
    PayloadImageField({ name: 'backgroundImage', description: 'For image-bg variant' }),
    SectionID,
  ],
  labels: {
    plural: { en: 'CTA Banners', pt: 'Banners CTA' },
    singular: { en: 'CTA Banner', pt: 'Banner CTA' },
  },
};
