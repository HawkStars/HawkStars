import { getPayloadConfig } from '../server';
import { cacheLife, cacheTag } from 'next/cache';
import { INITIATIVE_CACHE_TAG } from '@/payload/collections/Initiative';
import { Language } from '@/i18n/settings';

const getInitiativesQuery = async (locale: Language) => {
  'use cache';
  cacheLife('hours');
  cacheTag(INITIATIVE_CACHE_TAG);

  const payload = await getPayloadConfig();
  return await payload.find({
    collection: 'initiatives',
    locale,
    sort: ['order', '-createdAt'],
    limit: 100,
    depth: 1,
    // Only what the showcase renders — keeps the SEO meta out of the page payload.
    select: {
      title: true,
      description: true,
      url: true,
      mainImage: true,
      images: true,
      slug: true,
    },
  });
};

export { getInitiativesQuery };
