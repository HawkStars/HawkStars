import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb';

/**
 * The Instagram feed was removed: its block, API route, token refresh job and the
 * `instagramToken` / `instagramUserId` settings no longer exist. This clears what they
 * left in the database:
 *
 * - `instagram` blocks. The main page still held one in its rich text. Unlike a stale
 *   field, a stored block with no config is not ignored: the editor shows an error in its
 *   place and rich-text validation rejects the document ("Block instagram not found"), so
 *   the page could not be published again until someone deleted it by hand.
 * - The access token and user ID, in the `settings` global and in every stored version
 *   (each token refresh saved one, so old tokens sit in the version history too).
 * - `refreshInstagramToken` jobs and the scheduler's last-run entry. A queued job whose
 *   task is gone is marked as failed and kept forever.
 *
 * Works on raw documents, since Payload no longer knows these fields. Idempotent. The
 * deploy migrates before it swaps the build, which is safe for the previous release: the
 * feed is not on any public page, and its route already handles a missing token.
 *
 * `down` is a no-op: the token must not be restored, and the block has no config.
 */

const BLOCK_TYPE = 'instagram';
const SETTINGS_FIELDS = ['instagramToken', 'instagramUserId'];
const TASK_SLUG = 'refreshInstagramToken';

type Json = unknown;
type JsonObject = Record<string, unknown>;

const isObject = (value: Json): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A row of a blocks field, or a lexical block node carrying the block in `fields`. */
const isInstagramBlock = (value: Json): boolean =>
  isObject(value) &&
  (value.blockType === BLOCK_TYPE ||
    (value.type === 'block' && isObject(value.fields) && value.fields.blockType === BLOCK_TYPE));

/** Plain objects only: ObjectIds, dates and other BSON values are returned untouched. */
const isPlainObject = (value: Json): value is JsonObject =>
  isObject(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value));

/** Returns a copy of `value` without Instagram blocks, plus how many were removed. */
export const removeInstagramBlocks = (value: Json): { value: Json; changed: number } => {
  if (Array.isArray(value)) {
    let changed = 0;
    const next: Json[] = [];
    for (const item of value) {
      if (isInstagramBlock(item)) {
        changed += 1;
        continue;
      }
      const result = removeInstagramBlocks(item);
      changed += result.changed;
      next.push(result.value);
    }
    return { value: changed > 0 ? next : value, changed };
  }
  if (!isPlainObject(value)) return { value, changed: 0 };

  let changed = 0;
  const next: JsonObject = {};
  for (const [key, child] of Object.entries(value)) {
    const result = removeInstagramBlocks(child);
    changed += result.changed;
    next[key] = result.value;
  }
  return { value: changed > 0 ? next : value, changed };
};

/** Paths of the task's entries in the `payload-jobs-stats` global, one per queue. */
export const taskStatsPaths = (stats: Json): string[] => {
  const scheduledRuns = isObject(stats) ? stats.scheduledRuns : undefined;
  const queues = isObject(scheduledRuns) ? scheduledRuns.queues : undefined;
  if (!isObject(queues)) return [];
  return Object.entries(queues)
    .filter(([, queue]) => isObject(queue) && isObject(queue.tasks) && TASK_SLUG in queue.tasks)
    .map(([name]) => `stats.scheduledRuns.queues.${name}.tasks.${TASK_SLUG}`);
};

const unset = (paths: string[]) => ({
  $unset: Object.fromEntries(paths.map((path) => [path, ''])),
});

const anyExists = (paths: string[]) => ({
  $or: paths.map((path) => ({ [path]: { $exists: true } })),
});

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  const db = payload.db.connection.db;
  if (!db) return;

  const log = (message: string) => payload.logger.info(`[remove_instagram_feed] ${message}`);
  const collections = (await db.listCollections().toArray()).map((c) => c.name);

  // Payload's own bookkeeping collections never hold blocks.
  const contentCollections = collections.filter(
    (name) => !name.startsWith('payload-') && !name.startsWith('system.')
  );
  for (const collection of contentCollections) {
    let documents = 0;
    let removed = 0;

    for await (const doc of db.collection(collection).find({})) {
      const $set: JsonObject = {};
      for (const [key, current] of Object.entries(doc)) {
        const { value, changed } = removeInstagramBlocks(current);
        if (changed > 0) {
          $set[key] = value;
          removed += changed;
        }
      }
      if (Object.keys($set).length > 0) {
        await db.collection(collection).updateOne({ _id: doc._id }, { $set });
        documents += 1;
      }
    }

    if (removed > 0) log(`${collection}: removed ${removed} block(s) in ${documents} document(s)`);
  }

  // Only counts are logged, never the values.
  const settings = await db
    .collection('globals')
    .updateMany({ globalType: 'settings', ...anyExists(SETTINGS_FIELDS) }, unset(SETTINGS_FIELDS));
  log(`settings: cleared the token fields in ${settings.modifiedCount} document(s)`);

  const versionFields = SETTINGS_FIELDS.map((field) => `version.${field}`);
  const versions = await db
    .collection('_settings_versions')
    .updateMany(anyExists(versionFields), unset(versionFields));
  log(`_settings_versions: cleared the token fields in ${versions.modifiedCount} document(s)`);

  const jobs = await db.collection('payload-jobs').deleteMany({ taskSlug: TASK_SLUG });
  log(`payload-jobs: deleted ${jobs.deletedCount} job(s)`);

  for await (const doc of db.collection('globals').find({ globalType: 'payload-jobs-stats' })) {
    const paths = taskStatsPaths(doc.stats);
    if (paths.length === 0) continue;
    await db.collection('globals').updateOne({ _id: doc._id }, unset(paths));
    log(`payload-jobs-stats: removed ${paths.length} schedule entry(ies)`);
  }
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info(
    '[remove_instagram_feed] nothing to restore — the Instagram feed is no longer part of the site'
  );
}
