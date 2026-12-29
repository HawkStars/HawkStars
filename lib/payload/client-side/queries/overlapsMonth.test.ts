import { describe, expect, it } from 'vitest';
import { overlapsMonth } from './overlapsMonth';

describe('overlapsMonth', () => {
  it('bounds the month in UTC, whatever the visitor time zone', () => {
    expect(overlapsMonth('date', 9, 2026).or?.[0]).toEqual({
      date: {
        greater_than_equal: '2026-10-01T00:00:00.000Z',
        less_than: '2026-11-01T00:00:00.000Z',
      },
    });
  });

  it('also matches what started before the month and is still running', () => {
    expect(overlapsMonth('startDate', 10, 2026).or?.[1]).toEqual({
      and: [
        { startDate: { less_than: '2026-11-01T00:00:00.000Z' } },
        { endDate: { greater_than_equal: '2026-11-01T00:00:00.000Z' } },
      ],
    });
  });

  it('rolls over into the next year in December', () => {
    expect(overlapsMonth('date', 11, 2026).or?.[0]).toEqual({
      date: {
        greater_than_equal: '2026-12-01T00:00:00.000Z',
        less_than: '2027-01-01T00:00:00.000Z',
      },
    });
  });
});
