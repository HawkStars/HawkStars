import { linkGroup } from '@/payload/fields/linkGroup';
import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { localizedDefault } from '@/payload/utilities/localizedDefault';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const CampaignCountdownBlock: Block = {
  slug: 'campaignCountdown',
  interfaceName: 'CampaignCountdownBlock',
  admin: {
    group: BLOCK_GROUPS.fundraising,
  },
  fields: [
    blockPurpose({
      en: 'urgency before a deadline — a live countdown to a campaign’s end or an event’s start.',
      pt: 'urgência antes de um prazo — contagem decrescente até ao fim de uma campanha ou início de um evento.',
    }),
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: { en: 'Campaign or event title', pt: 'Título da campanha ou evento' },
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      admin: {
        description: {
          en: 'Brief description or urgency message',
          pt: 'Descrição breve ou mensagem de urgência',
        },
      },
    },
    {
      name: 'targetDate',
      type: 'date',
      label: { en: 'Target Date', pt: 'Data Alvo' },
      required: true,
      admin: {
        description: {
          en: 'Target end date for the countdown',
          pt: 'Data alvo de fim para a contagem decrescente',
        },
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    linkGroup({ overrides: { maxRows: 2 } }),
    {
      name: 'showDays',
      type: 'checkbox',
      label: { en: 'Show Days', pt: 'Mostrar Dias' },
      defaultValue: true,
    },
    {
      name: 'showHours',
      type: 'checkbox',
      label: { en: 'Show Hours', pt: 'Mostrar Horas' },
      defaultValue: true,
    },
    {
      name: 'showMinutes',
      type: 'checkbox',
      label: { en: 'Show Minutes', pt: 'Mostrar Minutos' },
      defaultValue: true,
    },
    {
      name: 'showSeconds',
      type: 'checkbox',
      label: { en: 'Show Seconds', pt: 'Mostrar Segundos' },
      defaultValue: true,
    },
    {
      name: 'theme',
      type: 'select',
      label: { en: 'Theme', pt: 'Tema' },
      options: [
        { label: { en: 'Light', pt: 'Claro' }, value: 'light' },
        { label: { en: 'Dark', pt: 'Escuro' }, value: 'dark' },
        { label: { en: 'Urgent (Red)', pt: 'Urgente (Vermelho)' }, value: 'urgent' },
      ],
      defaultValue: 'light',
      admin: {
        description: { en: 'Visual theme', pt: 'Tema visual' },
      },
    },
    {
      name: 'completedMessage',
      type: 'text',
      label: { en: 'Completed Message', pt: 'Mensagem de Conclusão' },
      defaultValue: localizedDefault('blocks.campaignEnded'),
      localized: true,
      admin: {
        description: {
          en: 'Message to show when countdown reaches zero',
          pt: 'Mensagem a mostrar quando a contagem chega a zero',
        },
      },
    },
    SectionID,
  ],
  labels: {
    plural: { en: 'Countdown', pt: 'Contagem Decrescente' },
    singular: { en: 'Countdown', pt: 'Contagem Decrescente' },
  },
};
