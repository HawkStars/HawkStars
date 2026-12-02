import 'server-only';

import type { TFunction } from 'i18next';
import type { CrowdfundingSetting } from '@/payload-types';
import { resolveMedia } from '@/payload/components/Media';
import type { WallLabels, WallSupporter } from './types';

/**
 * Narrows the CMS supporters to what the wall shows. The contributed `value` is internal
 * and is dropped here, before anything crosses into the client component.
 * Organisations come first, as on the campaign page: logos read better at the top.
 */
export const toWallSupporters = (supporters: CrowdfundingSetting['supporters']): WallSupporter[] =>
  (supporters ?? [])
    .filter((supporter) => supporter.name?.trim())
    .map((supporter, index) => ({
      id: supporter.id ?? `supporter-${index}`,
      name: supporter.name.trim(),
      type: supporter.type === 'person' ? ('person' as const) : ('entity' as const),
      logo: resolveMedia(supporter.logo)?.url ?? null,
    }))
    .sort((a, b) => Number(b.type === 'entity') - Number(a.type === 'entity'));

export const getWallLabels = (t: TFunction<string, string>): WallLabels => ({
  eyebrow: t('wall.eyebrow'),
  titlePrefix: t('wall.title_prefix'),
  titleHighlight: t('wall.title_highlight'),
  titleSuffix: t('wall.title_suffix'),
  description: t('wall.description'),
  statsTotal: t('wall.stats_total'),
  statsEntities: t('wall.stats_entities'),
  statsPeople: t('wall.stats_people'),
  cta: t('wall.cta'),
  back: t('wall.back'),
  spotlightLabel: t('wall.spotlight_label'),
  spotlightPosition: t('wall.spotlight_position'),
  typeEntity: t('wall.type_entity'),
  typePerson: t('wall.type_person'),
  filterLabel: t('wall.filter_label'),
  filterAll: t('wall.filter_all'),
  filterEntities: t('wall.filter_entities'),
  filterPeople: t('wall.filter_people'),
  searchLabel: t('wall.search_label'),
  searchPlaceholder: t('wall.search_placeholder'),
  shuffle: t('wall.shuffle'),
  pause: t('wall.pause'),
  play: t('wall.play'),
  previous: t('wall.previous'),
  next: t('wall.next'),
  ghost: t('wall.ghost'),
  ghostCta: t('wall.ghost_cta'),
  noResults: t('wall.no_results'),
  empty: t('wall.empty'),
  gridLabel: t('wall.grid_label'),
  showing: t('wall.showing'),
});
