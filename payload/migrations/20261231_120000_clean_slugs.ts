import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb';
import { isUrlSafeSlug } from '../hooks/formatSlug';
import transformSlug from '../utilities/transformSlug';

/**
 * Removes accents and other unsafe characters from every stored slug, and replaces the few
 * random or broken ones listed in `RENAMED_SLUGS`. The old addresses are not redirected.
 *
 * Writes to Mongo directly: going through the Local API would publish pending drafts, send
 * change notifications and bump `updatedAt`. The matching `slug` in saved versions is
 * updated too, otherwise the admin would open the old slug and save it back.
 *
 * Idempotent. A slug whose new value is already taken is left alone and logged.
 *
 * `down` is a no-op: the new slugs work with the previous release, and going back would
 * break the links shared since.
 */

/** Slugs that were random, cut short or a placeholder. Looked up once accents are removed. */
export const RENAMED_SLUGS = {
  news: {
    t2p90nsqz9: '4o-laboratorio-capacitacao-incubacao-i3social',
    aniversrio: 'aniversario-4-anos-hawk-stars',
    'apresentao-galeriasocial': 'apresentacao-galeria-social',
  },
  events: {
    test: '5-de-maio-biografia-visual',
    '4o-laboratorio-de-capacitacao-e-incubacao': '4th-training-and-incubation-lab',
  },
} as const satisfies Record<string, Record<string, string>>;

const COLLECTIONS = [
  'pages',
  'news',
  'hawk_projects',
  'hawk_events',
  'artworks',
  'artists',
  'curators',
  'initiatives',
] as const;

const RENAMES: Partial<Record<(typeof COLLECTIONS)[number], Record<string, string>>> = {
  news: RENAMED_SLUGS.news,
  hawk_events: RENAMED_SLUGS.events,
};

/**
 * The slug a stored value should have; the same value when nothing needs to change, and
 * empty when it has no usable character ("???").
 */
export const cleanSlug = (slug: string, renames: Record<string, string> = {}): string => {
  const safe = isUrlSafeSlug(slug) ? slug : transformSlug(slug);
  return Object.hasOwn(renames, safe) ? renames[safe] : safe;
};

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  const db = payload.db.connection.db;
  if (!db) return;
  const log = (message: string) => payload.logger.info(`[clean_slugs] ${message}`);

  for (const name of COLLECTIONS) {
    const collection = db.collection(name);
    const docs = await collection.find({ slug: { $type: 'string' } }, { projection: { slug: 1 } });

    for (const { _id, slug } of await docs.toArray()) {
      if (!slug) continue; // a draft without a slug yet: it gets one from its title on save
      // Nothing usable left: the id is always a valid, unique address.
      const next = cleanSlug(slug, RENAMES[name]) || String(_id);
      if (next === slug) continue;

      if (await collection.findOne({ slug: next, _id: { $ne: _id } })) {
        payload.logger.warn(`[clean_slugs] ${name}: "${next}" is taken — kept "${slug}"`);
        continue;
      }
      await collection.updateOne({ _id }, { $set: { slug: next } });
      await db
        .collection(`_${name}_versions`)
        .updateMany(
          { parent: { $in: [_id, String(_id)] as never[] }, 'version.slug': slug },
          { $set: { 'version.slug': next } }
        );
      log(`${name}: "${slug}" → "${next}"`);
    }
  }
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info('[clean_slugs] nothing to undo — the new slugs are kept');
}
