import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb';

/**
 * The homepage is now a static landing page (`HomeLanding`), so the `main-page` global was
 * removed from the CMS. This deletes its stored document, its version history and the
 * admin's saved editor state and edit lock for it.
 *
 * Only the page itself goes: the media and links it referenced live in their own
 * collections and are untouched. Idempotent.
 *
 * `down` is a no-op: the content is gone from the database. Recover it from a backup.
 */

const GLOBAL_SLUG = 'main-page';
const VERSIONS_COLLECTION = `_${GLOBAL_SLUG}_versions`;

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  const db = payload.db.connection.db;
  if (!db) return;

  const log = (message: string) => payload.logger.info(`[remove_main_page] ${message}`);

  const page = await db.collection('globals').deleteMany({ globalType: GLOBAL_SLUG });
  log(`globals: deleted ${page.deletedCount} document(s)`);

  const versionCollections = await db.listCollections({ name: VERSIONS_COLLECTION }).toArray();
  if (versionCollections.length > 0) {
    const versions = await db.collection(VERSIONS_COLLECTION).countDocuments();
    await db.collection(VERSIONS_COLLECTION).drop();
    log(`${VERSIONS_COLLECTION}: dropped with ${versions} version(s)`);
  }

  const preferences = await db
    .collection('payload-preferences')
    .deleteMany({ key: `global-${GLOBAL_SLUG}` });
  const locks = await db
    .collection('payload-locked-documents')
    .deleteMany({ globalSlug: GLOBAL_SLUG });
  log(`deleted ${preferences.deletedCount} preference(s) and ${locks.deletedCount} lock(s)`);
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info('[remove_main_page] nothing to restore — recover the page from a backup');
}
