import type { News, LatestNewsBlock } from '@/payload-types';
import type { Where } from 'payload';
import { stringify } from 'qs-esm';
import * as Sentry from '@sentry/nextjs';

import { CustomImageProps, getImagePayloadUrl } from '@/lib/image';

import type { Language } from '@/i18n/settings';
import API_CLIENT_PATHS from '../constants';

// --- LatestNewsBlock fetch helpers ---

export type LatestNewsItem = {
  heading: string;
  badge: string | null;
  date: string | null;
  description: string | null;
  image: Pick<CustomImageProps, 'url' | 'alt'> | null | undefined;
  href: string;
};

/**
 * Fetch the single most-recently-published news article, optionally filtered by type.
 */
const fetchLatestNews = async (
  locale: Language,
  newsType?: LatestNewsBlock['newsType']
): Promise<LatestNewsItem | null> => {
  const where: Where = {
    _status: { equals: 'published' },
  };

  if (newsType && newsType.length > 0) {
    where.type = { in: newsType };
  }

  const queryString = stringify(
    { where, locale, limit: 1, sort: '-publishedAt' },
    { addQueryPrefix: true }
  );

  try {
    const response = await fetch(`${API_CLIENT_PATHS.news}${queryString}`, { method: 'GET' });

    if (!response.ok) {
      Sentry.captureMessage('Failed to fetch latest news', {
        level: 'error',
        extra: { status: response.status },
      });
      return null;
    }

    const result = await response.json();
    const doc: News = result.docs[0] ?? null;
    if (!doc) return null;

    return {
      heading: doc.title,
      // The type key, not a label: HawkLabel translates it via `label.<type>`. Passing the
      // English label made that lookup miss, so the badge read "NEWS" on /pt.
      badge: doc.type ?? null,
      date: doc.publishedAt ?? null,
      description: null,
      image: getImagePayloadUrl(doc.mainImage) ?? null,
      href: `/news/${doc.slug}`,
    };
  } catch (error) {
    Sentry.captureException(error);
    return null;
  }
};

/**
 * Fetch the most recently created hawk event, optionally filtered by event type.
 *
 * NOTE: previously this function incorrectly fetched from /api/news — it now
 * correctly targets /api/hawk_events.
 */
const fetchLatestHawkEvent = async (
  locale: Language,
  eventType?: LatestNewsBlock['eventType']
): Promise<LatestNewsItem | null> => {
  const where: Where = {};

  if (eventType && eventType.length > 0) where.type_event = { in: eventType };

  const queryString = stringify(
    { where, locale, limit: 1, sort: '-createdAt' },
    { addQueryPrefix: true }
  );

  try {
    const response = await fetch(`${API_CLIENT_PATHS.events}${queryString}`, { method: 'GET' });

    if (!response.ok) {
      Sentry.captureMessage('Failed to fetch latest hawk event:', {
        extra: { statusText: response.statusText },
      });
      return null;
    }

    const result = await response.json();
    const doc = result.docs[0] ?? null;
    if (!doc) return null;

    return {
      heading: doc.heading,
      // The type key, as above: the view translates it.
      badge: doc.type_event ?? null,
      date: null,
      description: doc.description ?? null,
      image: getImagePayloadUrl(doc.image) ?? null,
      href: `/events/${doc.slug}`,
    };
  } catch (error) {
    Sentry.captureException(error);
    return null;
  }
};

export { fetchLatestNews, fetchLatestHawkEvent };
