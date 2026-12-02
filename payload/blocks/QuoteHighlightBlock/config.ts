import { PayloadImageField } from '@/payload/fields/ImageType';
import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const QuoteHighlightBlock: Block = {
  slug: 'quoteHighlight',
  interfaceName: 'QuoteHighlightBlock',
  admin: {
    group: BLOCK_GROUPS.text,
  },
  fields: [
    blockPurpose(
      {
        en: 'one memorable sentence from a person, set large, with their name and photo.',
        pt: 'uma frase marcante de uma pessoa, em destaque, com nome e fotografia.',
      },
      {
        en: 'Several quotes from participants? Use “Testimonials”.',
        pt: 'Várias citações de participantes? Use “Testemunhos”.',
      }
    ),
    {
      name: 'quote',
      type: 'textarea',
      required: true,
      localized: true,
      label: { en: 'Quote', pt: 'Citação' },
    },
    {
      name: 'author',
      type: 'text',
      required: true,
      localized: true,
      label: { en: 'Author', pt: 'Autor' },
    },
    {
      name: 'authorTitle',
      type: 'text',
      localized: true,
      label: { en: 'Author Title', pt: 'Título do Autor' },
    },
    PayloadImageField({ label: 'Author Photo', name: 'authorPhoto', required: false }),
    {
      name: 'style',
      type: 'select',
      label: { en: 'Style', pt: 'Estilo' },
      options: [
        { label: { en: 'Centered', pt: 'Centrado' }, value: 'centered' },
        { label: { en: 'With Border', pt: 'Com Borda' }, value: 'bordered' },
        { label: { en: 'Highlighted', pt: 'Destacado' }, value: 'highlighted' },
      ],
      defaultValue: 'centered',
    },
    SectionID,
  ],
  labels: {
    plural: { en: 'Quote Highlights', pt: 'Citações em Destaque' },
    singular: { en: 'Quote Highlight', pt: 'Citação em Destaque' },
  },
};
