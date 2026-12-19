import type { Block } from 'payload';
import { PayloadImageField } from '@/payload/fields/ImageType';
import SectionID from '@/payload/fields/SectionID';
import { link } from '@/payload/fields/link';
import { BLOCK_GROUPS } from '../groups';
import { blockPurpose } from '@/payload/fields/BlockPurpose';

export const CrowdfundingImageBannerBlock: Block = {
  slug: 'crowdfundingImageBanner',
  interfaceName: 'CrowdfundingImageBannerBlock',
  labels: {
    singular: { en: 'Crowdfunding Image Banner', pt: 'Banner de Imagem de Crowdfunding' },
    plural: { en: 'Crowdfunding Image Banners', pt: 'Banners de Imagem de Crowdfunding' },
  },
  admin: {
    group: BLOCK_GROUPS.fundraising,
  },
  fields: [
    blockPurpose({
      en: 'a full-width campaign image that links to the crowdfunding page.',
      pt: 'uma imagem de campanha em largura total com link para a página de crowdfunding.',
    }),
    PayloadImageField({
      name: 'image',
      label: 'Banner Image',
      required: true,
      description: {
        en: 'Full-width banner image displayed across pages.',
        pt: 'Imagem de banner a largura total exibida em páginas.',
      },
    }),
    link({
      localizedLabel: true,
      name: 'url',
      labelInformation: 'Link URL',
      description: {
        en: 'URL to navigate to when the banner is clicked.',
        pt: 'URL para navegar quando o banner é clicado.',
      },
    }),
    SectionID,
  ],
};
