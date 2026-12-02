import SectionID from '@/payload/fields/SectionID';
import { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const SectionTitleBlock: Block = {
  slug: 'sectionTitleBlock',
  interfaceName: 'SectionTitleBlock',
  labels: {
    singular: { en: 'Section Title', pt: 'Título de Secção' },
    plural: { en: 'Section Titles', pt: 'Títulos de Secção' },
  },
  admin: {
    group: BLOCK_GROUPS.text,
  },
  fields: [
    blockPurpose(
      {
        en: 'a heading that opens the next part of the page, with an optional eyebrow and one-line subtitle.',
        pt: 'um título que abre a próxima parte da página, com sobretítulo e subtítulo opcionais.',
      },
      {
        en: 'Need a paragraph under it? Use “Title & Description”.',
        pt: 'Precisa de um parágrafo por baixo? Use “Título e Descrição”.',
      }
    ),
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      label: { en: 'Eyebrow label', pt: 'Etiqueta' },
      admin: {
        description: {
          en: 'Short uppercase label shown above the title, e.g. "Main programmes". Leave empty to show just the accent rule.',
          pt: 'Etiqueta curta em maiúsculas mostrada acima do título, ex. "Programas principais". Deixe vazio para mostrar apenas a linha de destaque.',
        },
      },
    },
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', pt: 'Título' },
      required: true,
      localized: true,
    },
    {
      name: 'subtitle',
      type: 'text',
      label: { en: 'Subtitle', pt: 'Subtítulo' },
      required: false,
      localized: true,
    },
    SectionID,
  ],
};
