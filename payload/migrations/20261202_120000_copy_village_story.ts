import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb';

/**
 * The Global Village story moved from the CMS `village` page into Crowdfunding Settings →
 * Village Story (`villageStory`, a localized blocks field). This copies the page's story
 * blocks across, per locale, so the old page can be deleted.
 *
 * The page may hold its blocks in the rich-text `layout` (as lexical block nodes) or in the
 * `blocks` list; both are read, layout first, matching what /global-village rendered.
 * Only block types the new field accepts are kept (the page's hero and CTAs are dropped).
 *
 * Goes through the Local API rather than raw Mongo so relationship IDs are stored the way
 * Payload expects and a published version is written. Idempotent and non-destructive: a
 * locale whose Village Story already has content is left alone, and the page is untouched.
 *
 * `down` is a no-op: clearing the field could erase edits made after the copy.
 */

const PAGE_SLUG = 'village';
const GLOBAL_SLUG = 'crowdfunding-settings';
const LOCALES = ['pt', 'en'] as const;

export const STORY_BLOCK_TYPES = new Set([
  'globalVillageBanner',
  'imageComparisonSlider',
  'whyHereWhyNowBlock',
  'contentWithImage',
  'growthVisionBlock',
  'imageShowcase',
  'dataGridBlock',
  'sectionTitleBlock',
  'quoteHighlight',
]);

type StoryBlock = { blockType: string; id?: string; [key: string]: unknown };
type LexicalNode = { type?: string; fields?: unknown };
type VillagePage = {
  layout?: { root?: { children?: LexicalNode[] } } | null;
  blocks?: unknown[] | null;
};

const isStoryBlock = (value: unknown): value is StoryBlock =>
  typeof value === 'object' &&
  value !== null &&
  STORY_BLOCK_TYPES.has((value as StoryBlock).blockType);

/**
 * The page's story blocks in render order, without their row `id` so Payload issues fresh
 * ones (the same page block would otherwise carry one id into both locales).
 */
export const extractVillageStory = (page: VillagePage): StoryBlock[] => {
  const fromLayout = (page.layout?.root?.children ?? [])
    .filter((node) => node.type === 'block')
    .map((node) => node.fields);
  return [...fromLayout, ...(page.blocks ?? [])].filter(isStoryBlock).map((block) => {
    const { id: _id, ...rest } = block;
    return rest as StoryBlock;
  });
};

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const log = (message: string) => payload.logger.info(`[copy_village_story] ${message}`);

  for (const locale of LOCALES) {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: PAGE_SLUG } },
      locale,
      fallbackLocale: false,
      depth: 0,
      limit: 1,
      req,
    });
    const page = docs[0] as VillagePage | undefined;
    if (!page) {
      log(`no "${PAGE_SLUG}" page — nothing to copy`);
      return;
    }

    const settings = await payload.findGlobal({
      slug: GLOBAL_SLUG,
      locale,
      fallbackLocale: false,
      depth: 0,
      req,
    });
    if ((settings.villageStory ?? []).length > 0) {
      log(`${locale}: Village Story already filled in — skipped`);
      continue;
    }

    const story = extractVillageStory(page);
    if (story.length === 0) {
      log(`${locale}: page has no story blocks — skipped`);
      continue;
    }

    await payload.updateGlobal({
      slug: GLOBAL_SLUG,
      locale,
      depth: 0,
      draft: false,
      data: { _status: 'published', villageStory: story } as never,
      req,
    });
    log(`${locale}: copied ${story.length} block(s)`);
  }
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info(
    '[copy_village_story] nothing to undo — Village Story is kept so later edits are not lost'
  );
}
