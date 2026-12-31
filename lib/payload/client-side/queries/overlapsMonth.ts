import type { Where } from 'payload';

/**
 * Matches documents active at some point in a calendar month (`month` is 0-based): they
 * start in it, or started earlier and end in or after it. A document with no end date
 * counts as a single day.
 *
 * Bounds are in UTC because Payload stores day-only dates at 12:00 UTC, so the visitor's
 * own time zone can't push a day into the neighbouring month.
 */
export const overlapsMonth = (startField: string, month: number, year: number): Where => {
  const monthStart = new Date(Date.UTC(year, month, 1)).toISOString();
  const nextMonthStart = new Date(Date.UTC(year, month + 1, 1)).toISOString();

  return {
    or: [
      { [startField]: { greater_than_equal: monthStart, less_than: nextMonthStart } },
      {
        and: [
          { [startField]: { less_than: monthStart } },
          { endDate: { greater_than_equal: monthStart } },
        ],
      },
    ],
  };
};

/** Payload returns 10 documents unless told otherwise, which would cut a busy month short. */
export const MONTH_LIMIT = 100;
