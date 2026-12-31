import type { GlobalConfig } from 'payload';
import { authenticatedAdmin } from '@/payload/access/authenticatedAdmin';
import { GROUP_LABELS } from '@/payload/constants';
import { createRevalidateGlobalHook } from '@/payload/utilities/revalidateGlobal';

export const WebsiteSettings: GlobalConfig = {
  slug: 'settings',
  label: {
    pt: 'Configurações',
    en: 'Settings',
  },
  access: {
    read: authenticatedAdmin,
    update: authenticatedAdmin,
  },
  admin: {
    group: GROUP_LABELS.settings,
    description: {
      en: 'Configure website settings, such as the crowdfunding supporters file.',
      pt: 'Configure as definições do website, como o ficheiro de apoiantes do crowdfunding.',
    },
  },
  fields: [
    {
      label: { en: 'Crowdfunding', pt: 'Crowdfunding' },
      type: 'group',
      fields: [
        {
          name: 'crowdfundingFileId',
          label: { en: 'Drive File Id', pt: 'Ficheiro Drive' },
          type: 'text',
          admin: {
            description: {
              en: 'File Id that will be used to update the crowdfunding supporters.',
              pt: 'Ficheiro ID que vai ser usado para dar update aos supporters do crowdfunding',
            },
          },
        },
      ],
    },
  ],
  lockDocuments: {
    duration: 1000 * 60 * 5, // Lock documents for 5 minutes
  },
  hooks: {
    afterChange: [createRevalidateGlobalHook('settings')],
  },
  versions: {
    drafts: false,
  },
};
