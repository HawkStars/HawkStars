import SectionID from '@/payload/fields/SectionID';
import type { Block } from 'payload';
import { localizedDefault } from '@/payload/utilities/localizedDefault';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const NewsletterSignupBlock: Block = {
  slug: 'newsletterSignup',
  interfaceName: 'NewsletterSignupBlock',
  admin: {
    group: BLOCK_GROUPS.action,
  },
  fields: [
    blockPurpose({
      en: 'inviting visitors to subscribe to the newsletter with their email.',
      pt: 'convidar os visitantes a subscrever a newsletter com o email.',
    }),
    {
      name: 'title',
      type: 'text',
      defaultValue: localizedDefault('blocks.stayUpdated'),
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
    {
      name: 'buttonText',
      type: 'text',
      defaultValue: localizedDefault('blocks.subscribe'),
      localized: true,
      label: { en: 'Button Text', pt: 'Texto do Botão' },
    },
    SectionID,
  ],
  labels: {
    plural: { en: 'Newsletter Signups', pt: 'Inscrições na Newsletter' },
    singular: { en: 'Newsletter Signup', pt: 'Inscrição na Newsletter' },
  },
};
