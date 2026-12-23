const queues = new Map<string, Promise<unknown>>();

/**
 * Runs `task` after every earlier task with the same key has finished, so a
 * read-then-write on one document can't interleave with another.
 *
 * In-process only: enough while production runs a single instance (see
 * `ecosystem.config.cjs`). Move this to the database before adding more.
 */
export function withLock<T>(key: string, task: () => Promise<T>): Promise<T> {
  const previous = queues.get(key) ?? Promise.resolve();
  const run = previous.then(task, task);
  const settled = run.catch(() => undefined);
  queues.set(key, settled);
  void settled.then(() => {
    if (queues.get(key) === settled) queues.delete(key);
  });
  return run;
}
