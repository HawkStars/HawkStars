import { cacheLife, cacheTag } from 'next/cache';
import { getPayloadConfig } from '../server';
import { MEDIA_CACHE_TAG } from '@/payload/collections/Media';

export type SectionPhoto = {
  id: string;
  url: string;
  alt: string;
  width?: number;
  height?: number;
};

/** Media documents whose "Section" field equals `section`, newest first. */
export const getMediaBySection = async (section: string): Promise<SectionPhoto[]> => {
  'use cache';
  cacheLife('hours');
  cacheTag(MEDIA_CACHE_TAG);

  const payload = await getPayloadConfig();
  const { docs } = await payload.find({
    collection: 'media',
    where: { section: { equals: section } },
    sort: '-createdAt',
    limit: 200,
    depth: 0,
  });

  return docs.flatMap(({ id, url, alt, width, height }) =>
    url ? [{ id, url, alt, width: width ?? undefined, height: height ?? undefined }] : []
  );
};
