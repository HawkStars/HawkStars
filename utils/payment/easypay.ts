import type { EasyPaySubscription } from '@/types/payment/easypay';

/** EasyPay is given this long to answer before the request is abandoned. */
const REQUEST_TIMEOUT_MS = 15_000;

function checkEasyPaySetup() {
  if (!process.env.EASYPAY_ACCOUNT_ID)
    throw new Error('EASYPAY_ACCOUNT_ID environment variable is not assigned');

  if (!process.env.EASYPAY_API_KEY)
    throw new Error('EASYPAY_API_KEY environment variable is not assigned');

  if (!process.env.EASYPAY_API_URL)
    throw new Error('EASYPAY_API_URL environment variable is not assigned');
}

/** Calls the EasyPay API with the donations account. */
const easyPayFetch = (path: string, init: RequestInit = {}) =>
  fetch(`${process.env.EASYPAY_API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      AccountId: process.env.EASYPAY_ACCOUNT_ID!,
      ApiKey: process.env.EASYPAY_API_KEY!,
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

/** A recurring donation as EasyPay has it, with every charge made so far. */
async function getSubscription(id: string): Promise<EasyPaySubscription> {
  checkEasyPaySetup();
  const response = await easyPayFetch(`/subscription/${encodeURIComponent(id)}`, {
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`EasyPay GET /subscription failed (${response.status})`);
  return response.json();
}

export { checkEasyPaySetup, easyPayFetch, getSubscription };
