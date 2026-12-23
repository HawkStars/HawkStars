import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BasePayload } from 'payload';

const { mockGetSubscription } = vi.hoisted(() => ({ mockGetSubscription: vi.fn() }));
vi.mock('@/utils/payment/easypay', () => ({ getSubscription: mockGetSubscription }));
vi.mock('@sentry/nextjs', () => ({ captureMessage: vi.fn() }));

import { recordSubscriptionCharges } from './subscriptions';

type Row = Record<string, unknown> & { id: string };

function fakePayload(rows: Row[]) {
  const payload = {
    find: vi.fn(async () => ({ docs: structuredClone(rows) })),
    create: vi.fn(async ({ data }: { data: object }) => {
      rows.push({ id: `row-${rows.length + 1}`, ...data });
    }),
    update: vi.fn(async ({ id, data }: { id: string; data: object }) => {
      Object.assign(
        rows.find((row) => row.id === id)!,
        data
      );
    }),
  };
  return payload as unknown as BasePayload;
}

const signUpRow = (): Row => ({
  id: 'row-1',
  donor: 'Ana',
  is_anonymous: true,
  value: 10,
  is_confirmed: false,
  contribution_type: 'BANK',
  easypay_id: 'key-1',
  transaction_key: 'key-1',
});

const charge = (id: string, month: string, paid = 10) => ({
  id,
  date: `2026-${month}-01T10:00:00Z`,
  values: { requested: 10, paid },
});

const confirmedTotal = (rows: Row[]) =>
  rows.filter((row) => row.is_confirmed).reduce((sum, row) => sum + Number(row.value), 0);

describe('recordSubscriptionCharges', () => {
  beforeEach(() => mockGetSubscription.mockReset());

  it('confirms the sign-up row with the first charge', async () => {
    const rows = [signUpRow()];
    mockGetSubscription.mockResolvedValue({
      id: 'sub-1',
      key: 'key-1',
      transactions: [charge('t1', '01')],
    });

    await recordSubscriptionCharges(fakePayload(rows), 'sub-1', 'key-1');

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ is_confirmed: true, easypay_id: 't1' });
  });

  it('adds one row per later charge, including ones missed before, and keeps anonymity', async () => {
    const rows = [signUpRow()];
    mockGetSubscription.mockResolvedValue({
      id: 'sub-1',
      key: 'key-1',
      transactions: [charge('t3', '03'), charge('t1', '01'), charge('t2', '02')],
    });

    await recordSubscriptionCharges(fakePayload(rows), 'sub-1', 'key-1');

    expect(rows.map((row) => row.easypay_id)).toEqual(['t1', 't2', 't3']);
    expect(rows.every((row) => row.is_anonymous)).toBe(true);
    expect(confirmedTotal(rows)).toBe(30);
  });

  it('counts a charge once when the notification arrives twice at the same time', async () => {
    const rows = [signUpRow()];
    const payload = fakePayload(rows);
    mockGetSubscription.mockResolvedValue({
      id: 'sub-1',
      key: 'key-1',
      transactions: [charge('t1', '01'), charge('t2', '02')],
    });

    await Promise.all([
      recordSubscriptionCharges(payload, 'sub-1', 'key-1'),
      recordSubscriptionCharges(payload, 'sub-1', 'key-1'),
    ]);

    expect(confirmedTotal(rows)).toBe(20);
  });

  it('ignores charges that were not paid', async () => {
    const rows = [signUpRow()];
    mockGetSubscription.mockResolvedValue({
      id: 'sub-1',
      key: 'key-1',
      transactions: [charge('t1', '01', 0)],
    });

    await recordSubscriptionCharges(fakePayload(rows), 'sub-1', 'key-1');

    expect(confirmedTotal(rows)).toBe(0);
  });

  it('records nothing for a subscription with another key', async () => {
    const rows = [signUpRow()];
    mockGetSubscription.mockResolvedValue({
      id: 'sub-2',
      key: 'other',
      transactions: [charge('t1', '01')],
    });

    await recordSubscriptionCharges(fakePayload(rows), 'sub-2', 'key-1');

    expect(confirmedTotal(rows)).toBe(0);
  });
});
