import { PayloadImageField } from '@/payload/fields/ImageType';
import { linkGroup } from '@/payload/fields/linkGroup';
import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const HeroWithBackgroundImage: Block = {
  slug: 'heroWithBackgroundImage',
  interfaceName: 'HeroWithBackgroundImageBlock',
  admin: {
    group: BLOCK_GROUPS.header,
  },
  fields: [
    blockPurpose(
      {
        en: 'opening a page with one strong photograph behind the title and up to two buttons.',
        pt: 'abrir uma página com uma fotografia forte por trás do título e até dois botões.',
      },
      {
        en: 'Several photos that rotate? Use “Hero Slideshow”.',
        pt: 'Várias fotografias a alternar? Use “Cabeçalho em Slideshow”.',
      }
    ),
    PayloadImageField({
      name: 'backgroundImage',
      label: 'Background Image',
      required: true,
      description: {
        en: 'Background image for the hero section',
        pt: 'Imagem de fundo para a secção hero',
      },
    }),
    {
      name: 'headingLevel',
      type: 'select',
      label: { en: 'Heading level', pt: 'Nível do título' },
      defaultValue: 'h1',
      options: [
        { label: 'H1 (page title)', value: 'h1' },
        { label: 'H2 (secondary section)', value: 'h2' },
      ],
      admin: {
        description: {
          en: 'Leave as H1 unless another hero on this page is already the page title — a page must have exactly one H1 (AUDIT.md A11Y-M3).',
          pt: 'Deixe H1 a menos que outro hero nesta página já seja o título — uma página deve ter exatamente um H1 (AUDIT.md A11Y-M3).',
        },
      },
    },
    {
      name: 'title',
      type: 'textarea',
      label: { en: 'Title', pt: 'Título' },
      required: true,
      localized: true,
      admin: {
        description: { en: 'Main heading text', pt: 'Texto do título principal' },
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: { en: 'Subtitle', pt: 'Subtítulo' },
      localized: true,
      admin: {
        description: { en: 'Subtitle or description text', pt: 'Texto do subtítulo ou descrição' },
      },
    },
    {
      name: 'overlayOpacity',
      type: 'number',
      label: { en: 'Overlay Opacity', pt: 'Opacidade da Sobreposição' },
      min: 0,
      max: 100,
      defaultValue: 50,
      admin: {
        description: { en: 'Overlay darkness (0-100%)', pt: 'Escuridão da sobreposição (0-100%)' },
      },
    },
    linkGroup({ overrides: { maxRows: 2 } }),
    {
      name: 'textAlignment',
      type: 'select',
      label: { en: 'Text Alignment', pt: 'Alinhamento do Texto' },
      options: [
        { label: { en: 'Left', pt: 'Esquerda' }, value: 'left' },
        { label: { en: 'Center', pt: 'Centro' }, value: 'center' },
        { label: { en: 'Right', pt: 'Direita' }, value: 'right' },
      ],
      defaultValue: 'center',
      admin: {
        description: { en: 'Text alignment', pt: 'Alinhamento do texto' },
      },
    },
    SectionID,
  ],
  labels: {
    plural: { en: 'Hero with Background Image', pt: 'Cabeçalho com Imagem de Fundo' },
    singular: { en: 'Hero with Background Image', pt: 'Cabeçalho com Imagem de Fundo' },
  },
};
