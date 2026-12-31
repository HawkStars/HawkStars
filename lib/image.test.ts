import { describe, expect, it } from 'vitest';
import type { ImageType, Media } from '@/payload-types';
import { getMetaImage, getShareImage } from './image';

const media = {
  id: '690b080bd9ef49dec832db6d',
  url: 'https://res.cloudinary.com/demo/image/upload/v1/media/assentamentos.webp',
  alt: 'Assentamentos',
  width: 1297,
  height: 882,
} as Media;

describe('getMetaImage', () => {
  it('returns the populated Media from the polymorphic SEO image', () => {
    expect(getMetaImage({ image: { relationTo: 'media', value: media } })).toBe(media);
  });

  it('ignores an unpopulated relation (bare id) so callers fall back to their cover', () => {
    expect(getMetaImage({ image: { relationTo: 'media', value: media.id } })).toBeUndefined();
  });

  it('ignores a missing or empty share image', () => {
    expect(getMetaImage(undefined)).toBeUndefined();
    expect(getMetaImage(null)).toBeUndefined();
    expect(getMetaImage({ image: null })).toBeUndefined();
    expect(getMetaImage({})).toBeUndefined();
  });

  it('ignores a Media document without a url', () => {
    expect(
      getMetaImage({ image: { relationTo: 'media', value: { ...media, url: null } } })
    ).toBeUndefined();
  });
});

describe('getShareImage', () => {
  const cover = { imageType: 'upload', image: { ...media, url: 'https://x/cover.jpg' } };
  const gallery = { internalImages: [{ image: 'bare-id' }, { image: media }] };

  it('prefers the SEO image, then the cover, then the gallery', () => {
    const doc = { cover: cover as ImageType, gallery };
    expect(getShareImage({ ...doc, meta: { image: media } })?.url).toBe(media.url);
    expect(getShareImage(doc)?.url).toBe('https://x/cover.jpg');
    expect(getShareImage({ gallery })?.url).toBe(media.url);
  });

  it('skips a cover group with nothing chosen in it', () => {
    const empty = { imageType: 'upload', image: null } as ImageType;
    expect(getShareImage({ cover: empty, gallery })?.url).toBe(media.url);
  });

  it('uses an external photo, or nothing', () => {
    const externalImages = [{ url: 'https://x/a.jpg', alt: 'A' }];
    expect(getShareImage({ gallery: { externalImages } })?.url).toBe('https://x/a.jpg');
    expect(getShareImage({})).toBeUndefined();
  });
});
