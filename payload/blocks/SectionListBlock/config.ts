import SectionID from '@/payload/fields/SectionID';
import { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const SectionListBlock: Block = {
  slug: 'sectionListBlock',
  interfaceName: 'SectionListBlock',
  labels: {
    singular: { en: 'Section List', pt: 'Lista de Secção' },
    plural: { en: 'Section Lists', pt: 'Listas de Secção' },
  },
  admin: {
    group: BLOCK_GROUPS.text,
  },
  fields: [
    blockPurpose(
      {
        en: 'a list of short named items with a line of explanation each (objectives, services, statutes).',
        pt: 'uma lista de itens curtos, cada um com uma linha de explicação (objetivos, serviços, estatutos).',
      },
      {
        en: 'If each item deserves an icon and a card, use “Values Grid”.',
        pt: 'Se cada item merece um ícone e um cartão, use “Grelha de Valores”.',
      }
    ),
    {
      name: 'ordered',
      type: 'checkbox',
      label: { en: 'Ordered (numbered) list', pt: 'Lista Ordenada (numerada)' },
      defaultValue: false,
    },
    {
      name: 'items',
      type: 'array',
      label: { en: 'Items', pt: 'Itens' },
      required: true,
      minRows: 1,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/payload/components/admin/GenericArrayRowLabel',
        },
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          label: { en: 'Label', pt: 'Rótulo' },
          required: true,
          localized: true,
        },
        {
          name: 'description',
          type: 'text',
          label: { en: 'Description', pt: 'Descrição' },
          required: false,
          localized: true,
        },
      ],
      interfaceName: 'SectionListBlockItem',
    },
    SectionID,
  ],
};
