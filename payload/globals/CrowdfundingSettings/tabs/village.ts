import { Tab } from 'payload';
import { ContentWithImage } from '@/payload/blocks/ContentWithImage/config';
import { DataGridBlock } from '@/payload/blocks/DataGridBlock/config';
import { GlobalVillageBannerBlock } from '@/payload/blocks/GlobalVillageBanner/config';
import { GrowthVisionBlock } from '@/payload/blocks/GrowthVisionBlock/config';
import { ImageComparisonSliderBlock } from '@/payload/blocks/ImageComparisonSliderBlock/config';
import { ImageShowcaseBlock } from '@/payload/blocks/ImageShowcaseBlock/config';
import { QuoteHighlightBlock } from '@/payload/blocks/QuoteHighlightBlock/config';
import { SectionTitleBlock } from '@/payload/blocks/SectionTitleBlock/config';
import { WhyHereWhyNowBlock } from '@/payload/blocks/WhyHereWhyNowBlock/config';

/**
 * The Global Village story shown between the campaign sections on /global-village.
 * Replaces the old CMS `village` page. Each section takes the first block of its type
 * (the two "Why here?" blocks: challenges first, then opportunities), so order only
 * matters between those two.
 */
const CrowdfundingSettingsVillageTab: Tab = {
  label: { pt: 'História da Village', en: 'Village Story' },
  description: {
    pt: 'O texto e as imagens da história do Global Village mostrados na página /global-village.',
    en: 'The Global Village story text and images shown on the /global-village page.',
  },
  fields: [
    {
      name: 'villageStory',
      type: 'blocks',
      // The whole list is per language, like a page layout. Payload ignores `localized`
      // on the blocks' own fields when the parent is localized.
      localized: true,
      label: { pt: 'Secções da história', en: 'Story sections' },
      admin: {
        description: {
          pt: 'Um bloco por secção: Banner (manifesto), Comparador (antes/depois), dois "Porquê aqui?" (desafios e depois oportunidades), Conteúdo com imagem (proposta), Visão em crescimento, Galeria, Tabela de dados (impacto), Título de secção (junta-te) e Citação.',
          en: 'One block per section: Banner (manifesto), Comparison slider (before/after), two "Why here?" blocks (challenges, then opportunities), Content with image (proposal), Growth vision, Image showcase (gallery), Data grid (impact), Section title (join us) and Quote.',
        },
      },
      blocks: [
        GlobalVillageBannerBlock,
        ImageComparisonSliderBlock,
        WhyHereWhyNowBlock,
        ContentWithImage,
        GrowthVisionBlock,
        ImageShowcaseBlock,
        DataGridBlock,
        SectionTitleBlock,
        QuoteHighlightBlock,
      ],
    },
  ],
};

export default CrowdfundingSettingsVillageTab;
