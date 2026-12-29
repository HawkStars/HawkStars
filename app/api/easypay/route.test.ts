import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// vi.mock is hoisted to the top of the file - use vi.hoisted for variables referenced inside the factory
const {
  mockPayloadCreate,
  mockPayloadFind,
  mockPayloadUpdate,
  mockHandleArtOrderNotification,
  mockRecordSubscriptionCharges,
} = vi.hoisted(() => ({
  mockRecordSubscriptionCharges: vi.fn(),
  mockPayloadCreate: vi.fn(),
  mockPayloadFind: vi.fn(),
  mockPayloadUpdate: vi.fn(),
  mockHandleArtOrderNotification: vi.fn(),
}));

vi.mock('@/lib/payload/server', () => ({
  getPayloadConfig: vi.fn().mockResolvedValue({
    create: mockPayloadCreate,
    find: mockPayloadFind,
    update: mockPayloadUpdate,
    // No transaction key in these tests belongs to an artwork order.
    count: vi.fn().mockResolvedValue({ totalDocs: 0 }),
  }),
}));

vi.mock('@/lib/art-gallery/orders', () => ({
  handleArtOrderNotification: mockHandleArtOrderNotification,
}));

vi.mock('@/lib/donations/subscriptions', () => ({
  recordSubscriptionCharges: mockRecordSubscriptionCharges,
}));

import { POST } from './route';

const WEBHOOK_SECRET = 'test-shared-secret';

function makeRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/easypay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-token': WEBHOOK_SECRET, ...headers },
    body: JSON.stringify(body),
  });
}

// A request with no valid token — used to assert the endpoint still rejects
// unauthenticated callers.
function makeUnauthenticatedRequest(body: unknown): Request {
  return new Request('http://localhost/api/easypay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('POST /api/easypay (webhook)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.EASYPAY_WEBHOOK_SECRET = WEBHOOK_SECRET;

    // Every handler now calls `payload.find` before it writes — the transaction
    // handlers to locate the row to update, and the authorisation handler for its
    // idempotency check. A bare `vi.fn()` resolves to `undefined`, so reading
    // `.docs` off it would throw and turn every answer into a 500.
    // Default to "nothing found"; the suites that need a hit override it below.
    mockPayloadFind.mockResolvedValue({ docs: [] });
  });

  afterEach(() => {
    delete process.env.EASYPAY_WEBHOOK_SECRET;
  });

  describe('authorisation (webhook secret)', () => {
    it('rejects requests with no token when a secret is configured', async () => {
      const response = await POST(makeUnauthenticatedRequest({ id: 'x' }));
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
    });

    it('rejects requests with a token supplied only via the query string', async () => {
      const request = new Request(`http://localhost/api/easypay?token=${WEBHOOK_SECRET}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'x' }),
      });
      const response = await POST(request);

      expect(response.status).toBe(401);
    });

    it('rejects requests with an incorrect token', async () => {
      const response = await POST(makeRequest({ id: 'x' }, { 'x-webhook-token': 'wrong' }));

      expect(response.status).toBe(401);
    });

    it('fails closed (401) when EASYPAY_WEBHOOK_SECRET is not configured at all', async () => {
      delete process.env.EASYPAY_WEBHOOK_SECRET;

      const response = await POST(makeRequest({ id: 'x' }));

      expect(response.status).toBe(401);
    });

    it('accepts requests with the correct x-webhook-token header', async () => {
      const response = await POST(
        makeRequest({ id: 'gen-000', type: 'capture', status: 'pending' })
      );

      expect(response.status).toBe(200);
    });
  });

  describe('invalid payload', () => {
    it('returns 400 when body is missing an id', async () => {
      const request = makeRequest({ type: 'capture', status: 'success' });
      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Invalid payload');
    });

    it('returns 400 for an empty object', async () => {
      const request = makeRequest({});
      const response = await POST(request);

      expect(response.status).toBe(400);
    });
  });

  describe('authorisation notifications', () => {
    const authorisationPayload = {
      id: 'auth-001',
      value: 50,
      currency: 'EUR',
      key: 'txn-key-abc',
      customer: {
        id: 'cust-001',
        name: 'Maria Silva',
        email: 'maria@example.com',
      },
      method: 'cc',
      account: { id: 'acct-001' },
      authorisation: { id: 'auth-id-xyz' },
    };

    it('creates a contribution record with is_confirmed: false', async () => {
      const request = makeRequest(authorisationPayload);
      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(mockPayloadCreate).toHaveBeenCalledOnce();

      const createCall = mockPayloadCreate.mock.calls[0]?.[0];
      expect(createCall.collection).toBe('contributions');
      expect(createCall.data.donor).toBe('Maria Silva');
      expect(createCall.data.value).toBe(50);
      expect(createCall.data.is_confirmed).toBe(false);
      expect(createCall.data.contribution_type).toBe('BANK');
      expect(createCall.data.extra_info).toContain('CC');
      expect(createCall.data.extra_info).toContain('auth-id-xyz');
    });

    it('sets is_anonymous: false when customer name is present', async () => {
      const request = makeRequest(authorisationPayload);
      await POST(request);

      const createCall = mockPayloadCreate.mock.calls[0]?.[0];
      expect(createCall.data.is_anonymous).toBe(false);
    });

    it('uses "Anonymous" and is_anonymous: true when customer name is absent', async () => {
      const anonymousPayload = {
        ...authorisationPayload,
        customer: { id: 'cust-002', name: '', email: 'anon@example.com' },
      };

      const request = makeRequest(anonymousPayload);
      await POST(request);

      const createCall = mockPayloadCreate.mock.calls[0]?.[0];
      expect(createCall.data.donor).toBe('Anonymous');
      expect(createCall.data.is_anonymous).toBe(true);
    });

    it('falls back to notification id when authorisation id is absent', async () => {
      const payloadWithoutAuthId = {
        ...authorisationPayload,
        authorisation: null as unknown as { id: string },
      };

      const request = makeRequest(payloadWithoutAuthId);
      await POST(request);

      const createCall = mockPayloadCreate.mock.calls[0]?.[0];
      expect(createCall.data.extra_info).toContain('auth-001');
    });

    it('looks the transaction key up before creating', async () => {
      await POST(makeRequest(authorisationPayload));

      expect(mockPayloadFind).toHaveBeenCalledOnce();
      const findCall = mockPayloadFind.mock.calls[0]?.[0];
      expect(findCall.collection).toBe('contributions');
      expect(findCall.where.transaction_key.equals).toBe('txn-key-abc');
      expect(findCall.limit).toBe(1);
    });

    it('does not create a second row when EasyPay replays the notification', async () => {
      // /api/donate already inserted a row carrying this transaction key, and EasyPay
      // retries notifications. Creating unconditionally double-counted the donation,
      // and the public transparency total sums `value` over confirmed rows.
      mockPayloadFind.mockResolvedValueOnce({
        docs: [{ id: 'contrib-existing', transaction_key: 'txn-key-abc' }],
      });

      const response = await POST(makeRequest(authorisationPayload));

      expect(response.status).toBe(200);
      expect(mockPayloadCreate).not.toHaveBeenCalled();
    });

    it('asks EasyPay to retry when the idempotency lookup throws', async () => {
      mockPayloadFind.mockRejectedValueOnce(new Error('DB error'));

      const response = await POST(makeRequest(authorisationPayload));

      expect(response.status).toBe(500);
      expect(mockPayloadCreate).not.toHaveBeenCalled();
    });

    it('asks EasyPay to retry when Payload create throws an error', async () => {
      mockPayloadCreate.mockRejectedValueOnce(new Error('DB error'));

      const request = makeRequest(authorisationPayload);
      const response = await POST(request);

      expect(response.status).toBe(500);
      expect((await response.json()).success).toBe(false);
    });
  });

  describe('transaction notifications', () => {
    const transactionPayload = {
      id: 'txn-001',
      key: 'txn-key-abc',
      type: 'capture',
      status: 'success',
      messages: [],
      date: '2024-01-01T00:00:00.000Z',
      value: 50,
      currency: 'EUR',
      method: 'cc',
    };

    const existingContribution = { id: 'contrib-001', extra_info: 'txn-key-abc', value: 50 };

    beforeEach(() => {
      mockPayloadFind.mockResolvedValue({ docs: [existingContribution] });
    });

    it('updates contribution to is_confirmed: true on success', async () => {
      const request = makeRequest(transactionPayload);
      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockPayloadFind).toHaveBeenCalledOnce();
      expect(mockPayloadUpdate).toHaveBeenCalledOnce();

      const updateCall = mockPayloadUpdate.mock.calls[0]?.[0];
      expect(updateCall.id).toBe('contrib-001');
      expect(updateCall.data.is_confirmed).toBe(true);
    });

    it('updates contribution to is_confirmed: false on failure', async () => {
      const failedPayload = { ...transactionPayload, status: 'failed' };

      const request = makeRequest(failedPayload);
      await POST(request);

      const updateCall = mockPayloadUpdate.mock.calls[0]?.[0];
      expect(updateCall.data.is_confirmed).toBe(false);
    });

    it('does not update contribution when status is pending', async () => {
      const pendingPayload = { ...transactionPayload, status: 'pending' };

      const request = makeRequest(pendingPayload);
      await POST(request);

      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });

    it('warns but does not throw when no contribution is found', async () => {
      mockPayloadFind.mockResolvedValueOnce({ docs: [] });

      const request = makeRequest(transactionPayload);
      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });

    it('finds contribution by transaction key', async () => {
      const request = makeRequest(transactionPayload);
      await POST(request);

      const findCall = mockPayloadFind.mock.calls[0]?.[0];
      expect(findCall.collection).toBe('contributions');
      expect(findCall.where.transaction_key.equals).toBe('txn-key-abc');
      expect(findCall.limit).toBe(1);
    });

    it('refuses to confirm when the notified amount does not match the stored one', async () => {
      // Authentication here is one static shared secret that EasyPay sends on
      // every callback, so anyone holding it could otherwise confirm any
      // contribution — and the public transparency total sums confirmed rows.
      mockPayloadFind.mockResolvedValueOnce({ docs: [{ ...existingContribution, value: 50 }] });

      const response = await POST(makeRequest({ ...transactionPayload, value: 5000 }));

      expect(response.status).toBe(200);
      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });

    it('refuses to confirm a payment in another currency', async () => {
      mockPayloadFind.mockResolvedValueOnce({ docs: [existingContribution] });

      const response = await POST(makeRequest({ ...transactionPayload, currency: 'USD' }));

      expect(response.status).toBe(200);
      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });

    it('does not un-confirm an already-confirmed contribution on a replayed failure', async () => {
      // `failed` notifications are replayable; moving a settled donation back out
      // of the published total is the wrong direction to fail in.
      mockPayloadFind.mockResolvedValueOnce({
        docs: [{ ...existingContribution, is_confirmed: true }],
      });

      const response = await POST(makeRequest({ ...transactionPayload, status: 'failed' }));

      expect(response.status).toBe(200);
      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });

    it('still confirms when the stored contribution has no recorded value', async () => {
      mockPayloadFind.mockResolvedValueOnce({
        docs: [{ id: 'contrib-legacy', extra_info: 'txn-key-abc' }],
      });

      await POST(makeRequest(transactionPayload));

      expect(mockPayloadUpdate).toHaveBeenCalledOnce();
    });

    it('asks EasyPay to retry when Payload update throws an error', async () => {
      mockPayloadUpdate.mockRejectedValueOnce(new Error('DB error'));

      const request = makeRequest(transactionPayload);
      const response = await POST(request);

      expect(response.status).toBe(500);
    });

    it('confirms the donation when EasyPay retries after a database error', async () => {
      mockPayloadUpdate.mockRejectedValueOnce(new Error('DB error'));

      expect((await POST(makeRequest(transactionPayload))).status).toBe(500);
      expect((await POST(makeRequest(transactionPayload))).status).toBe(200);
      expect(mockPayloadUpdate).toHaveBeenLastCalledWith(
        expect.objectContaining({ data: { is_confirmed: true } })
      );
    });
  });

  describe('generic notifications', () => {
    const baseGenericPayload = {
      id: 'gen-001',
      key: 'txn-key-generic',
      type: 'capture',
      status: 'success',
      messages: [],
      date: '2024-01-01T00:00:00.000Z',
    };

    const existingContribution = {
      id: 'contrib-gen-001',
      extra_info: 'txn-key-generic',
      value: 50,
    };

    it('updates contribution to is_confirmed: true on capture success', async () => {
      mockPayloadFind.mockResolvedValue({ docs: [existingContribution] });

      const request = makeRequest(baseGenericPayload);
      await POST(request);

      const updateCall = mockPayloadUpdate.mock.calls[0]?.[0];
      expect(updateCall.data.is_confirmed).toBe(true);
    });

    it('updates contribution to is_confirmed: false on failed generic notification', async () => {
      mockPayloadFind.mockResolvedValue({ docs: [existingContribution] });
      const failedPayload = { ...baseGenericPayload, status: 'failed' };

      const request = makeRequest(failedPayload);
      await POST(request);

      const updateCall = mockPayloadUpdate.mock.calls[0]?.[0];
      expect(updateCall.data.is_confirmed).toBe(false);
    });

    it('does not update contribution when capture type but status is pending', async () => {
      const pendingPayload = { ...baseGenericPayload, status: 'pending' };

      const request = makeRequest(pendingPayload);
      await POST(request);

      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });

    it('does not update contribution when type is not capture and status is success', async () => {
      const nonCapturePayload = { ...baseGenericPayload, type: 'single' };

      const request = makeRequest(nonCapturePayload);
      await POST(request);

      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });
  });

  describe('notifications as EasyPay documents them', () => {
    const subscriptionCapture = {
      id: 'sub-1',
      key: 'sub-key',
      type: 'subscription_capture',
      status: 'success',
      messages: null,
      date: '2026-09-23 10:00:00',
    };
    const payment = {
      id: 'single-1',
      key: 'txn-key',
      value: '50',
      currency: 'EUR',
      method: 'MBW',
      customer: { name: 'Ana' },
      transaction: { id: 'cap-1', key: 'txn-key', type: 'capture' },
    };

    it("accepts the secret in EasyPay's own x-easypay-code header", async () => {
      const request = makeUnauthenticatedRequest({ id: 'x' });
      request.headers.set('x-easypay-code', WEBHOOK_SECRET);
      expect((await POST(request)).status).toBe(200);
    });

    it('records the charges of a recurring donation', async () => {
      const response = await POST(makeRequest(subscriptionCapture));

      expect(response.status).toBe(200);
      expect(mockRecordSubscriptionCharges).toHaveBeenCalledWith(
        expect.anything(),
        'sub-1',
        'sub-key'
      );
    });

    it('asks EasyPay to retry when a charge could not be recorded', async () => {
      mockRecordSubscriptionCharges.mockRejectedValueOnce(new Error('timeout'));
      expect((await POST(makeRequest(subscriptionCapture))).status).toBe(500);
    });

    it('confirms a donation from a payment notification with string amounts', async () => {
      mockPayloadFind.mockResolvedValueOnce({ docs: [{ id: 'c1', value: 50 }] });
      await POST(makeRequest(payment));
      expect(mockPayloadUpdate.mock.calls[0]?.[0].data.is_confirmed).toBe(true);
    });

    it('does not confirm a payment notification for another amount', async () => {
      mockPayloadFind.mockResolvedValueOnce({ docs: [{ id: 'c1', value: 50 }] });
      await POST(makeRequest({ ...payment, value: '5' }));
      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });
  });

  describe('response format', () => {
    it('returns 500 with success: false on internal errors, so EasyPay retries', async () => {
      // Force Payload to throw an error
      mockPayloadFind.mockRejectedValueOnce(new Error('Unexpected DB failure'));

      const transactionPayload = {
        id: 'err-001',
        key: 'txn-key-err',
        type: 'capture',
        status: 'success',
        messages: [],
        date: '2024-01-01T00:00:00.000Z',
        value: 10,
        currency: 'EUR',
      };

      const request = makeRequest(transactionPayload);
      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.success).toBe(false);
    });
  });

  describe('artwork orders (gallery EasyPay account, same endpoint)', () => {
    const galleryNotification = {
      id: 'notif-art',
      key: 'art-order-key',
      type: 'capture',
      status: 'success',
      messages: [],
      date: '2026-09-23T10:00:00Z',
    };

    it('lets the art order re-check the payment for its transaction key', async () => {
      mockHandleArtOrderNotification.mockResolvedValueOnce(true);

      const response = await POST(makeRequest(galleryNotification));

      expect(response.status).toBe(200);
      expect(mockHandleArtOrderNotification).toHaveBeenCalledWith(
        expect.anything(),
        'art-order-key',
        'notif-art'
      );
      expect(mockPayloadFind).not.toHaveBeenCalled();
      expect(mockPayloadUpdate).not.toHaveBeenCalled();
      expect(mockPayloadCreate).not.toHaveBeenCalled();
    });

    it('accepts gallery notifications without the shared secret (they are re-verified with EasyPay)', async () => {
      mockHandleArtOrderNotification.mockResolvedValueOnce(true);

      const response = await POST(makeUnauthenticatedRequest(galleryNotification));

      expect(response.status).toBe(200);
      expect(mockHandleArtOrderNotification).toHaveBeenCalledWith(
        expect.anything(),
        'art-order-key',
        'notif-art'
      );
    });

    it('still rejects donation notifications without the shared secret', async () => {
      mockHandleArtOrderNotification.mockResolvedValueOnce(false);

      const response = await POST(
        makeUnauthenticatedRequest({ ...galleryNotification, key: 'donation-key' })
      );

      expect(response.status).toBe(401);
      expect(mockPayloadFind).not.toHaveBeenCalled();
      expect(mockPayloadUpdate).not.toHaveBeenCalled();
    });
  });
});
