import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const StepsConfigBlock: Block = {
  slug: 'stepsBlock',
  interfaceName: 'StepsBlock',
  admin: {
    group: BLOCK_GROUPS.cards,
  },
  fields: [
    blockPurpose(
      {
        en: 'a numbered process the visitor follows in order (how to apply, how to volunteer).',
        pt: 'um processo numerado que o visitante segue por ordem (como candidatar-se, como ser voluntário).',
      },
      { en: 'Dates or years? Use “Timeline”.', pt: 'Datas ou anos? Use “Cronologia”.' }
    ),
    {
      type: 'select',
      name: 'numberOfColumnsPerRow',
      required: true,
      label: { en: 'Columns per Row', pt: 'Colunas por Linha' },
      options: [
        { label: '2', value: '2' },
        { label: '3', value: '3' },
        { label: '4', value: '4' },
        { label: '5', value: '5' },
      ],
      admin: {
        description: {
          en: 'Select the number of columns per row for the steps layout.',
          pt: 'Selecione o número de colunas por linha para o layout de passos.',
        },
      },
    },
    {
      type: 'select',
      name: 'dotColor',
      required: true,
      defaultValue: 'green',
      label: { en: 'Colour', pt: 'Cor' },
      options: [
        { label: { en: 'Green (default)', pt: 'Verde (predefinido)' }, value: 'green' },
        { label: { en: 'Terracotta', pt: 'Terracota' }, value: 'red' },
        { label: { en: 'Gold', pt: 'Dourado' }, value: 'yellow' },
        { label: { en: 'Blue — Erasmus+ style', pt: 'Azul — estilo Erasmus+' }, value: 'blue' },
      ],
      admin: {
        description: {
          en: 'Colour of the step dots and numbers. Blue switches to the Erasmus+ look (serif type); use it only on Erasmus+ content.',
          pt: 'Cor dos pontos e números dos passos. O azul muda para o visual Erasmus+ (letra serifada); use-o só em conteúdo Erasmus+.',
        },
      },
    },
    {
      type: 'array',
      name: 'steps',
      interfaceName: 'StepsBlockItem',
      minRows: 1,
      required: true,
      label: { en: 'Steps', pt: 'Passos' },
      fields: [
        {
          type: 'text',
          name: 'title',
          localized: true,
          required: true,
          label: { en: 'Title', pt: 'Título' },
          admin: { description: { en: 'Title of the step', pt: 'Título do passo' } },
        },
        {
          type: 'text',
          name: 'description',
          localized: true,
          required: true,
          label: { en: 'Description', pt: 'Descrição' },
          admin: { description: { en: 'Description of the step', pt: 'Descrição do passo' } },
        },
      ],
    },
    SectionID,
  ],
  labels: {
    plural: { en: 'Steps', pt: 'Passos' },
    singular: { en: 'Steps', pt: 'Passos' },
  },
};
