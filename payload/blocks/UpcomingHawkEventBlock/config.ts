import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { localizedDefault } from '@/payload/utilities/localizedDefault';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const UpcomingHawkEventBlock: Block = {
  slug: 'upcomingHawkEvent',
  interfaceName: 'UpcomingHawkEventBlock',
  admin: {
    group: BLOCK_GROUPS.news,
  },
  fields: [
    blockPurpose(
      {
        en: 'featuring the next upcoming event automatically.',
        pt: 'destacar automaticamente o próximo evento.',
      },
      { en: 'Several events? Use “Agenda”.', pt: 'Vários eventos? Use “Agenda”.' }
    ),
    {
      name: 'title',
      type: 'text',
      defaultValue: localizedDefault('blocks.upcomingEvent'),
      localized: true,
      label: { en: 'Title', pt: 'Título' },
      admin: {
        description: {
          en: 'Section heading displayed above the event',
          pt: 'Título da secção exibido acima do evento',
        },
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      localized: true,
      label: { en: 'Subtitle', pt: 'Subtítulo' },
      admin: {
        description: { en: 'Optional section description', pt: 'Descrição opcional da secção' },
      },
    },
    {
      name: 'eventType',
      type: 'select',
      hasMany: true,
      label: { en: 'Event Type', pt: 'Tipo de Evento' },
      options: [
        { label: { en: 'Local Event', pt: 'Evento Local' }, value: 'local_event' },
        {
          label: { en: 'International Event', pt: 'Evento Internacional' },
          value: 'international_event',
        },
        { label: { en: 'Other', pt: 'Outro' }, value: 'other' },
      ],
      admin: {
        description: {
          en: 'Filter by event type. Leave empty to show the next upcoming event regardless of type.',
          pt: 'Filtre por tipo de evento. Deixe vazio para mostrar o próximo evento independentemente do tipo.',
        },
      },
    },
    {
      name: 'linkLabel',
      type: 'text',
      defaultValue: localizedDefault('blocks.learnMore'),
      localized: true,
      label: { en: 'Link Label', pt: 'Rótulo do Link' },
      admin: {
        description: {
          en: 'Label for the link to the event page',
          pt: 'Rótulo para o link da página do evento',
        },
      },
    },
    SectionID,
  ],
  labels: {
    singular: { en: 'Next Event', pt: 'Próximo Evento' },
    plural: { en: 'Next Event', pt: 'Próximo Evento' },
  },
};
