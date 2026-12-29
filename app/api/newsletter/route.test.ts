import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ValidationError } from 'payload';

const { mockCreate, mockCount } = vi.hoisted(() => ({ mockCreate: vi.fn(), mockCount: vi.fn() }));

vi.mock('@/lib/payload/server', () => ({
  getPayloadConfig: vi.fn().mockResolvedValue({ create: mockCreate, count: mockCount }),
}));

import { POST } from './route';
import { resetRateLimit } from '@/utils/rateLimit';

const subscribe = (body: unknown) =>
  POST(
    new Request('http://localhost/api/newsletter', { method: 'POST', body: JSON.stringify(body) })
  );

/** What Payload's Mongo adapter throws for a duplicate value in a unique field. */
const duplicateEmail = () =>
  new ValidationError({
    collection: 'newsletter_subscribers',
    errors: [{ message: 'Value must be unique', path: 'email' }],
  });

describe('POST /api/newsletter', () => {
  beforeEach(() => {
    resetRateLimit();
    mockCreate.mockReset();
    mockCount.mockReset().mockResolvedValue({ totalDocs: 0 });
  });

  it('adds a new subscriber', async () => {
    const response = await subscribe({ email: 'ana@example.com', locale: 'pt' });

    expect(response.status).toBe(201);
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ data: { email: 'ana@example.com', locale: 'pt' } })
    );
  });

  it('answers an existing subscriber exactly like a new one', async () => {
    const fresh = await subscribe({ email: 'ana@example.com' });

    mockCreate.mockRejectedValueOnce(duplicateEmail());
    mockCount.mockResolvedValueOnce({ totalDocs: 1 });
    const repeated = await subscribe({ email: 'ana@example.com' });

    expect(repeated.status).toBe(201);
    expect(fresh.status).toBe(201);
    expect(await repeated.json()).toEqual(await fresh.json());
  });

  it('reports other database errors', async () => {
    mockCreate.mockRejectedValueOnce(new Error('DB down'));

    expect((await subscribe({ email: 'ana@example.com' })).status).toBe(500);
    expect(mockCount).toHaveBeenCalledOnce();
  });

  it('rejects an invalid email', async () => {
    expect((await subscribe({ email: 'not-an-email' })).status).toBe(400);
    expect(mockCreate).not.toHaveBeenCalled();
  });
});
