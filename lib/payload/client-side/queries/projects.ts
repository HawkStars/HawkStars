import type { AgendaBlock, HawkProject } from '@/payload-types';
import type { Where } from 'payload';
import { stringify } from 'qs-esm';

import API_CLIENT_PATHS from '../constants';
import payloadClientQuery from '../client';
import { MONTH_LIMIT, overlapsMonth } from './overlapsMonth';
import type { Language } from '@/i18n/settings';

type FetchAgendaEventsOptions = {
  locale: Language;
  maxEvents?: AgendaBlock['maxEvents'];
};

const fetchAgendaProjects = async ({
  locale,
  maxEvents,
}: FetchAgendaEventsOptions): Promise<HawkProject[]> => {
  const today = new Date().toISOString();
  const limit = Math.min(maxEvents ?? 5, 20);

  const where: Where = {
    _status: { equals: 'published' },
    or: [{ startDate: { greater_than_equal: today } }, { endDate: { greater_than_equal: today } }],
  };

  const query = stringify({ where, locale, limit, sort: 'startDate' }, { addQueryPrefix: true });

  return await payloadClientQuery<HawkProject[]>({
    url: API_CLIENT_PATHS.projects,
    query,
    method: 'GET',
    fallback: [],
  });
};

/** Published projects whose activity falls in the given month, past months included. */
const getProjectsByMonthAndYear = async (
  locale: Language,
  month: number,
  year: number
): Promise<HawkProject[]> => {
  const where: Where = {
    and: [{ _status: { equals: 'published' } }, overlapsMonth('startDate', month, year)],
  };

  const query = stringify(
    { where, locale, sort: 'startDate', limit: MONTH_LIMIT },
    { addQueryPrefix: true }
  );

  return await payloadClientQuery<HawkProject[]>({
    url: API_CLIENT_PATHS.projects,
    query,
    method: 'GET',
    fallback: [],
  });
};

export { fetchAgendaProjects, getProjectsByMonthAndYear };
