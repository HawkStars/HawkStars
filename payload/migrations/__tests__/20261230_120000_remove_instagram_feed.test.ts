import { describe, expect, it } from 'vitest';
import { removeInstagramBlocks, taskStatsPaths } from '../20261230_120000_remove_instagram_feed';

const node = (blockType: string, extra: Record<string, unknown> = {}) => ({
  type: 'block',
  version: 2,
  fields: { id: blockType, blockType, ...extra },
});
const paragraph = { type: 'paragraph', children: [] };

describe('removeInstagramBlocks', () => {
  it('removes the lexical block node and keeps its siblings in order', () => {
    const layout = {
      root: { type: 'root', children: [node('agenda'), node('instagram'), paragraph] },
    };
    const { value, changed } = removeInstagramBlocks(layout);
    expect(changed).toBe(1);
    expect(value).toEqual({ root: { type: 'root', children: [node('agenda'), paragraph] } });
  });

  it('removes rows of a blocks field, under locale keys and inside versions', () => {
    const row = { blockType: 'instagram', version: 'grid' };
    const other = { blockType: 'faq' };
    const { value, changed } = removeInstagramBlocks({
      version: { blocks: { pt: [row, other], en: [row] } },
    });
    expect(changed).toBe(2);
    expect(value).toEqual({ version: { blocks: { pt: [other], en: [] } } });
  });

  it('keeps Instagram social links and post URLs', () => {
    const doc = {
      socialLinks: [{ platform: 'instagram', url: 'https://instagram.com/x' }],
      updates: [{ instagramUrl: 'https://www.instagram.com/p/abc' }],
      instagram: 'https://www.instagram.com/p/abc',
    };
    const result = removeInstagramBlocks(doc);
    expect(result.changed).toBe(0);
    expect(result.value).toBe(doc);
  });

  it('leaves dates and other class instances untouched', () => {
    const date = new Date('2026-12-30');
    const { value } = removeInstagramBlocks({ date, children: [node('instagram')] });
    expect((value as { date: Date }).date).toBe(date);
  });

  it('is idempotent', () => {
    const once = removeInstagramBlocks([node('instagram'), node('agenda')]).value;
    expect(removeInstagramBlocks(once).changed).toBe(0);
  });
});

describe('taskStatsPaths', () => {
  it('finds the refresh task in every queue and ignores other tasks', () => {
    const run = { lastScheduledRun: '2026-12-02T20:05:00.021Z' };
    const stats = {
      scheduledRuns: {
        queues: {
          default: { tasks: { refreshInstagramToken: run, cleanReadNotifications: run } },
          other: { tasks: { cleanReadNotifications: run } },
        },
      },
    };
    expect(taskStatsPaths(stats)).toEqual([
      'stats.scheduledRuns.queues.default.tasks.refreshInstagramToken',
    ]);
  });

  it('handles missing stats', () => {
    expect(taskStatsPaths(undefined)).toEqual([]);
    expect(taskStatsPaths({})).toEqual([]);
  });
});
