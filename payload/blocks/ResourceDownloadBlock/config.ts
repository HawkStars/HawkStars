import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const ResourceDownloadBlock: Block = {
  slug: 'resourceDownload',
  interfaceName: 'ResourceDownloadBlock',
  admin: {
    group: BLOCK_GROUPS.action,
  },
  fields: [
    blockPurpose({
      en: 'files people can download — reports, forms, guides — each with a title and description.',
      pt: 'ficheiros para transferir — relatórios, formulários, guias — cada um com título e descrição.',
    }),
    {
      name: 'title',
      type: 'text',
      localized: true,
      label: { en: 'Title', pt: 'Título' },
      admin: {
        description: {
          en: 'The title displayed above the list of resources.',
          pt: 'O título exibido acima da lista de recursos.',
        },
      },
    },
    {
      name: 'variation',
      type: 'select',
      label: { en: 'Variation', pt: 'Variação' },
      admin: {
        description: {
          en: 'Optional - Used to apply different styles to the resource item. Default is "Default".',
          pt: 'Opcional - Usado para aplicar estilos diferentes ao item de recurso. O padrão é "Lista".',
        },
      },
      defaultValue: 'list',
      options: [
        { label: { en: 'List', pt: 'Lista' }, value: 'list' },
        { label: { en: 'Card', pt: 'Cartão' }, value: 'card' },
      ],
    },
    {
      name: 'resources',
      type: 'array',
      interfaceName: 'ResourceItem',
      label: { en: 'Resources', pt: 'Recursos' },
      admin: {
        components: {
          RowLabel: '@/payload/components/admin/GenericArrayRowLabel',
        },
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          localized: true,
          label: { en: 'Title', pt: 'Título' },
          admin: {
            description: {
              en: 'A descriptive title for the resource.',
              pt: 'Um título descritivo para o recurso.',
            },
          },
          maxLength: 30,
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
          required: false,
          label: { en: 'Description', pt: 'Descrição' },
          admin: {
            description: {
              en: 'A brief description of the resource.',
              pt: 'Uma descrição breve do recurso.',
            },
          },
          maxLength: 80,
        },
        {
          name: 'file',
          type: 'upload',
          relationTo: 'documents',
          required: true,
          label: { en: 'File', pt: 'Ficheiro' },
        },
        {
          name: 'fileType',
          type: 'select',
          required: false,
          label: { en: 'File Type', pt: 'Tipo de Ficheiro' },
          options: [
            { label: 'PDF', value: 'pdf' },
            { label: { en: 'Document', pt: 'Documento' }, value: 'doc' },
            { label: { en: 'Spreadsheet', pt: 'Folha de Cálculo' }, value: 'xls' },
            { label: { en: 'Image', pt: 'Imagem' }, value: 'image' },
            { label: { en: 'Other', pt: 'Outro' }, value: 'other' },
          ],
          admin: {
            description: {
              en: 'Optional - Used to determine the icon displayed for the resource.',
              pt: 'Opcional - Usado para determinar o ícone exibido para o recurso.',
            },
          },
        },
      ],
    },
    SectionID,
  ],
  labels: {
    plural: { en: 'Downloads', pt: 'Transferências' },
    singular: { en: 'Downloads', pt: 'Transferências' },
  },
};
