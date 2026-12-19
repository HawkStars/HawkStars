import SectionID from '@/payload/fields/SectionID';
import { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

const TitleDescriptionBlock: Block = {
  slug: 'titleDescriptionBlock',
  labels: {
    singular: { en: 'Title & Description', pt: 'Título e Descrição' },
    plural: { en: 'Title & Description', pt: 'Título e Descrição' },
  },
  interfaceName: 'TitleDescriptionBlock',
  admin: {
    group: BLOCK_GROUPS.text,
  },
  fields: [
    blockPurpose(
      {
        en: 'a heading followed by a short paragraph of plain text — an intro to the section below.',
        pt: 'um título seguido de um parágrafo curto — uma introdução à secção seguinte.',
      },
      {
        en: 'With a picture beside the text, use “Content with Image”.',
        pt: 'Com uma imagem ao lado do texto, use “Conteúdo com Imagem”.',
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
      required: true,
      localized: true,
      label: { en: 'Title', pt: 'Título' },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: { en: 'Description', pt: 'Descrição' },
    },
    SectionID,
  ],
};

export default TitleDescriptionBlock;
