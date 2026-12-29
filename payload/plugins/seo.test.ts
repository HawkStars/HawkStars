import { describe, expect, it } from 'vitest';
import { generateSeoDescription, generateSeoImage, generateSeoTitle, generateSeoUrl } from './seo';

type Args = Parameters<typeof generateSeoUrl>[0];
const args = (value: Partial<Args>) => value as Args;
const pathname = async (value: Partial<Args>) =>
  new URL(await generateSeoUrl(args(value))).pathname;

describe('SEO tab defaults', () => {
  it.each<[Args['collectionSlug'], object, string]>([
    ['news', { slug: 'a-noticia' }, '/pt/news/a-noticia'],
    ['hawk_projects', { slug: 'eu-stars' }, '/pt/projects/eu-stars'],
    ['pages', { slug: 'ong' }, '/pt/ong'],
    ['initiatives', {}, '/pt/initiatives'],
  ])('previews the public address of %s', async (collectionSlug, doc, path) => {
    expect(await pathname({ collectionSlug, doc, locale: 'pt' })).toBe(path);
  });

  it('previews the list page of a global, in the language being edited', async () => {
    expect(await pathname({ globalSlug: 'events-list', doc: {}, locale: 'en' })).toBe('/en/events');
  });

  it('uses the title field each collection has', () => {
    expect(generateSeoTitle(args({ doc: { title: 'Notícia' } }))).toBe('Notícia');
    expect(generateSeoTitle(args({ doc: { heading: 'EU Stars' } }))).toBe('EU Stars');
    expect(generateSeoTitle(args({ doc: { name: 'Curadora' } }))).toBe('Curadora');
  });

  it('leaves the description empty rather than inventing one', () => {
    expect(generateSeoDescription(args({ doc: { details: { text: { root: {} } } } }))).toBe('');
  });

  it('reads the image from an upload field and from an image group', () => {
    expect(generateSeoImage(args({ doc: { image: 'media-1' } }))).toBe('media-1');
    const group = { imageType: 'upload', image: 'media-2' };
    expect(generateSeoImage(args({ doc: { mainImage: group } }))).toBe('media-2');
    expect(generateSeoImage(args({ doc: {} }))).toBe('');
  });
});
