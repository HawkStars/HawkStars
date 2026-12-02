import { describe, expect, it } from 'vitest';
import { extractVillageStory } from '../20261202_120000_copy_village_story';

describe('extractVillageStory', () => {
  it('reads layout block nodes first, then the blocks list, keeping only story blocks', () => {
    const page = {
      layout: {
        root: {
          children: [
            { type: 'paragraph' },
            { type: 'block', fields: { id: 'h', blockType: 'heroWithBackgroundImage' } },
            { type: 'block', fields: { id: 'a', blockType: 'globalVillageBanner', title: 'M' } },
            { type: 'block', fields: { id: 'b', blockType: 'whyHereWhyNowBlock', title: 'C' } },
          ],
        },
      },
      blocks: [
        { id: 'c', blockType: 'whyHereWhyNowBlock', title: 'O' },
        { id: 'd', blockType: 'cta' },
      ],
    };
    expect(extractVillageStory(page)).toEqual([
      { blockType: 'globalVillageBanner', title: 'M' },
      { blockType: 'whyHereWhyNowBlock', title: 'C' },
      { blockType: 'whyHereWhyNowBlock', title: 'O' },
    ]);
  });

  it('keeps nested data but drops the top-level row id', () => {
    const [block] = extractVillageStory({
      blocks: [{ id: 'x', blockType: 'dataGridBlock', items: [{ id: 'i1', value: 1 }] }],
    });
    expect(block).toEqual({ blockType: 'dataGridBlock', items: [{ id: 'i1', value: 1 }] });
  });

  it('handles an empty page', () => {
    expect(extractVillageStory({ layout: null, blocks: null })).toEqual([]);
  });
});
