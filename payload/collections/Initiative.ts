import type { CollectionConfig } from 'payload';
import { anyone } from '../access/anyone';
import { authenticated } from '../access/authenticated';
import { authenticatedAdmin } from '../access/authenticatedAdmin';
import { GROUP_LABELS } from '../constants';
import { PayloadImageField } from '../fields/ImageType';
import { createRevalidateHooks } from '../utilities/revalidateCollection';
import transformSlug from '../utilities/transformSlug';

export const INITIATIVE_CACHE_TAG = 'initiatives' as const;
const { afterChange: revalidateInitiative, afterDelete: revalidateInitiativeDelete } =
  createRevalidateHooks(INITIATIVE_CACHE_TAG);

/**
 * Initiatives — other products and platforms launched by HawkStars.
 *
 * Shown on the public /initiatives showcase. There is no per-initiative page yet;
 * the slug and SEO tab (added by the SEO plugin) are stored now so one can be added
 * later without a data migration.
 */
export const Initiative: CollectionConfig = {
  slug: 'initiatives',
  labels: {
    singular: { en: 'Initiative', pt: 'Iniciativa' },
    plural: { en: 'Initiatives', pt: 'Iniciativas' },
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'url', 'order', 'updatedAt'],
    description: {
      en: 'Other products and platforms launched by HawkStars. They are listed on the public initiatives page.',
      pt: 'Outros produtos e plataformas lançados pela HawkStars. São listados na página pública de iniciativas.',
    },
    group: GROUP_LABELS.organization,
  },
  defaultPopulate: {
    title: true,
    slug: true,
  },
  access: {
    admin: authenticated,
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticatedAdmin,
  },
  hooks: {
    afterChange: [revalidateInitiative],
    afterDelete: [revalidateInitiativeDelete],
  },
  fields: [
    {
      name: 'title',
      label: { en: 'Title', pt: 'Título' },
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: {
          en: 'Name of the product or platform.',
          pt: 'Nome do produto ou plataforma.',
        },
      },
    },
    {
      name: 'description',
      label: { en: 'Description', pt: 'Descrição' },
      type: 'textarea',
      required: true,
      localized: true,
      admin: {
        rows: 6,
        description: {
          en: 'What it is and who it is for. Shown on the initiatives page.',
          pt: 'O que é e a quem se destina. Mostrado na página de iniciativas.',
        },
      },
    },
    {
      name: 'url',
      label: { en: 'URL', pt: 'URL' },
      type: 'text',
      required: true,
      admin: {
        description: {
          en: 'Where the product or platform lives, e.g. https://example.org',
          pt: 'Onde o produto ou plataforma está disponível, ex: https://example.org',
        },
      },
      validate: (value: string | null | undefined) => {
        if (!value) return 'URL is required';
        try {
          const { protocol } = new URL(value);
          return protocol === 'https:' || protocol === 'http:' ? true : 'Use an http(s) URL';
        } catch {
          return 'Enter a full URL, including https://';
        }
      },
    },
    PayloadImageField({
      name: 'mainImage',
      label: { en: 'Main Image', pt: 'Imagem Principal' },
      required: true,
      description: {
        en: 'Cover image shown on the initiative card.',
        pt: 'Imagem de capa mostrada no cartão da iniciativa.',
      },
    }),
    {
      name: 'images',
      label: { en: 'Other Images', pt: 'Outras Imagens' },
      type: 'array',
      interfaceName: 'InitiativeImages',
      admin: {
        initCollapsed: true,
        description: {
          en: 'Screenshots or extra photos of the product.',
          pt: 'Capturas de ecrã ou fotos adicionais do produto.',
        },
      },
      fields: [
        PayloadImageField({
          name: 'image',
          label: { en: 'Image', pt: 'Imagem' },
          required: true,
        }),
      ],
    },
    {
      name: 'slug',
      label: 'Slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: {
          en: 'Generated from the title when left empty. Reserved for a future page per initiative.',
          pt: 'Gerado a partir do título quando vazio. Reservado para uma futura página por iniciativa.',
        },
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            const source = value || data?.title;
            return typeof source === 'string' && source ? transformSlug(source) : value;
          },
        ],
      },
    },
    {
      name: 'order',
      label: { en: 'Order', pt: 'Ordem' },
      type: 'number',
      defaultValue: 0,
      index: true,
      admin: {
        position: 'sidebar',
        description: {
          en: 'Lower numbers appear first on the page.',
          pt: 'Números mais baixos aparecem primeiro na página.',
        },
      },
    },
  ],
};
