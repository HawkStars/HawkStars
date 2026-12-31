import { describe, expect, it } from 'vitest';
import { META_DESCRIPTION_LENGTH, metaDescription } from './richText';

const rich = (...paragraphs: string[]) => ({
  root: { children: paragraphs.map((text) => ({ children: [{ text }] })) },
});

describe('metaDescription', () => {
  it('prefers the editor’s SEO text', () => {
    expect(metaDescription(' Written by hand ', 'lead', rich('body'))).toBe('Written by hand');
  });

  it('falls back to the first source with content', () => {
    expect(metaDescription('', null, rich(), rich('First.', 'Second.'))).toBe('First. Second.');
    expect(metaDescription(undefined, 'A  lead\ntext', rich('body'))).toBe('A lead text');
  });

  it('cuts long text at a word boundary', () => {
    const result = metaDescription(null, 'palavra '.repeat(60)) ?? '';
    expect(result.length).toBeLessThanOrEqual(META_DESCRIPTION_LENGTH + 1);
    expect(result).toMatch(/palavra…$/);
  });

  it('is undefined when there is nothing to say', () => {
    expect(metaDescription(null, null, rich())).toBeUndefined();
  });
});
