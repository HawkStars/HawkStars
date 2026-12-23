import { timingSafeEqual } from 'crypto';
import { getPayloadConfig } from '@/lib/payload/server';
import * as Sentry from '@sentry/nextjs';
import {
  EasyPayGenericNotification,
  EasyPayAuthorisationNotification,
  EasyPayPaymentNotification,
  EasyPayTransactionNotification,
} from '@/types/payment/easypay';
import { captureSentryMessage } from '@/lib/sentry/logs';
import { handleArtOrderNotification } from '@/lib/art-gallery/orders';
import { recordSubscriptionCharges } from '@/lib/donations/subscriptions';

const CONTRIBUTION_COLLECTION = 'contributions';

/**
 * Verify the request actually came from EasyPay.
 *
 * EasyPay v2 does not HMAC-sign notification payloads, so the recommended
 * defense is a shared secret on the notification URL plus (ideally) an
 * out-of-band status re-check against the EasyPay API. We require a secret
 * token, configured in EASYPAY_WEBHOOK_SECRET. EasyPay sends it as the
 * `x-easypay-code` header (the "code" next to each notification URL in its
 * backoffice, the only header name it supports); `x-webhook-token` is accepted
 * too, for a proxy that sets it. It is a header, NOT a query parameter: nginx logs the full
 * request URL including query strings to `access.log` verbatim, which would
 * otherwise leak the secret.
 *
 * If the secret is not configured we fail closed — better to drop a payment
 * confirmation (recoverable, EasyPay retries / can be reconciled from their
 * dashboard) than to run an unauthenticated write endpoint that can flip
 * `is_confirmed` on arbitrary contributions.
 */
function isAuthorisedWebhook(request: Request): boolean {
  const expected = process.env.EASYPAY_WEBHOOK_SECRET;

  if (!expected) {
    captureSentryMessage(
      'EasyPay webhook received without EASYPAY_WEBHOOK_SECRET configured — endpoint is unauthenticated',
      'warning'
    );

    return false;
  }

  const provided = request.headers.get('x-easypay-code') ?? request.headers.get('x-webhook-token');
  if (!provided) {
    captureSentryMessage('EasyPay webhook rejected: no x-easypay-code header', 'warning');
    return false;
  }

  // Compare as fixed-length buffers to avoid a timing side-channel; a plain
  // `===` short-circuits on the first mismatched byte, and a length mismatch
  // would throw in timingSafeEqual, so pad/hash both sides to a fixed size.
  const expectedBuf = Buffer.from(expected);
  const providedBuf = Buffer.from(provided);
  if (expectedBuf.length !== providedBuf.length) {
    captureSentryMessage('EasyPay webhook rejected: token length mismatch', 'warning');
    return false;
  }

  const ok = timingSafeEqual(expectedBuf, providedBuf);
  if (!ok) {
    // Every rejection is reported, not just a missing secret. A
    // present-but-wrong token used to fail silently, which looks identical to
    // "no donations came in today" — the webhook can be misconfigured for weeks
    // with nothing to alert on.
    captureSentryMessage('EasyPay webhook rejected: token mismatch', 'warning');
  }
  return ok;
}

/**
 * EasyPay Webhook Handler
 *
 * Receives POST notifications from EasyPay about payment status changes.
 * Notification types:
 * - Generic: { id, key, type, status, messages, date }
 * - Authorisation: { id, value, currency, key, customer, method, account, authorisation }
 * - Transaction: { id, key, value, currency, method, customer, account, transaction }
 *
 * Must respond with HTTP 200 within 20 seconds.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    // 1. Art gallery sale? Donations and gallery sales (two EasyPay accounts)
    //    notify this same endpoint; the transaction key tells them apart. A
    //    gallery notification only triggers a re-check of that order straight
    //    from EasyPay (its content is never trusted), so it doesn't need the
    //    shared secret — which EasyPay may not be able to send.
    if (typeof body?.key === 'string') {
      const payload = await getPayloadConfig();
      const notifiedId = typeof body.id === 'string' ? body.id : undefined;
      if (await handleArtOrderNotification(payload, body.key, notifiedId)) {
        return Response.json({ success: true }, { status: 200 });
      }
    }

    // 2. Otherwise it's a donation, handled from the notification itself —
    //    which is why it must carry the shared secret.
    if (!isAuthorisedWebhook(request)) {
      return Response.json({ success: false }, { status: 401 });
    }

    if (!body || !body.id) {
      return Response.json({ success: false, error: 'Invalid payload' }, { status: 400 });
    }

    // Determine notification type based on payload structure
    if (body.type === 'subscription_capture' && typeof body.key === 'string') {
      // Successful or not, the charges recorded are the ones EasyPay's API lists as paid.
      await recordSubscriptionCharges(await getPayloadConfig(), body.id, body.key);
    } else if (isPaymentNotification(body)) {
      await updateContributionStatus(body.transaction.key || body.key, true, {
        value: Number(body.value),
        currency: body.currency,
      });
    } else if (isAuthorisationNotification(body)) {
      await handleAuthorisationNotification(body);
    } else if (isTransactionNotification(body)) {
      await handleTransactionNotification(body);
    } else {
      await handleGenericNotification(body);
    }

    // Always respond with 200 to acknowledge receipt
    return Response.json({ success: true }, { status: 200 });
  } catch (e: unknown) {
    // A payment we could not check or record. Say so: EasyPay sends the notification
    // again (up to ten times over about 90 minutes), and every handler can be repeated.
    Sentry.captureException(e);
    return Response.json({ success: false }, { status: 500 });
  }
}

function isPaymentNotification(body: Record<string, unknown>): body is EasyPayPaymentNotification {
  return typeof body.transaction === 'object' && body.transaction !== null && 'value' in body;
}

function isAuthorisationNotification(
  body: Record<string, unknown>
): body is EasyPayAuthorisationNotification {
  return 'authorisation' in body && 'customer' in body && 'method' in body;
}

function isTransactionNotification(
  body: Record<string, unknown>
): body is EasyPayTransactionNotification {
  return 'type' in body && 'status' in body && 'value' in body;
}

/**
 * A notification may only confirm a contribution for the amount that was
 * actually requested. A notification that carries no value at all (the generic
 * capture shape) is accepted, since there is nothing to disagree with.
 */
function amountMatches(
  contribution: { value?: number | null },
  notification?: { value?: number; currency?: string }
): boolean {
  if (!notification || notification.value === undefined) return true;
  // Nothing recorded to disagree with (legacy rows). Treating a missing stored
  // value as 0 would refuse to confirm them forever.
  if (contribution.value === undefined || contribution.value === null) return true;
  if (notification.currency !== undefined && notification.currency !== 'EUR') return false;

  // Tolerance of one cent: these are floats on both sides of an HTTP boundary.
  return Math.abs(contribution.value - notification.value) < 0.01;
}

/**
 * Handle generic notifications (capture success/failure)
 */
async function handleGenericNotification(notification: EasyPayGenericNotification): Promise<void> {
  // The generic shape carries no `value`/`currency`, so there is no amount to
  // cross-check — only the transaction shape below can be verified.
  if (notification.status === 'success' && notification.type === 'capture') {
    await updateContributionStatus(notification.key, true);
  } else if (notification.status === 'failed') {
    await updateContributionStatus(notification.key, false);
  }
}

const VALID_PAYMENT_METHODS = ['CC', 'MB', 'MBW'] as const;
type ValidPaymentMethod = (typeof VALID_PAYMENT_METHODS)[number];

function toPaymentMethod(method: string): ValidPaymentMethod | undefined {
  const upper = method.toUpperCase();
  return VALID_PAYMENT_METHODS.includes(upper as ValidPaymentMethod)
    ? (upper as ValidPaymentMethod)
    : undefined;
}

/**
 * Handle authorisation notifications (payment authorised)
 */
async function handleAuthorisationNotification(
  notification: EasyPayAuthorisationNotification
): Promise<void> {
  // Create a contribution record when a payment is authorised.
  try {
    const payload = await getPayloadConfig();

    // Idempotency: EasyPay retries notifications, and /api/donate has already
    // inserted a row carrying this same transaction_key for card payments. Creating
    // unconditionally double-counted the donation — and the public transparency total
    // sums `value` over confirmed rows, so the published figure over-reported.
    const existing = await payload.find({
      collection: CONTRIBUTION_COLLECTION,
      where: { transaction_key: { equals: notification.key } },
      limit: 1,
      depth: 0,
    });

    if (existing.docs.length > 0) {
      Sentry.captureMessage(
        `Authorisation notification replayed for transaction key: ${notification.key}`,
        { level: 'info' }
      );
      return;
    }

    await payload.create({
      collection: CONTRIBUTION_COLLECTION,
      data: {
        donor: notification.customer?.name || 'Anonymous',
        value: notification.value,
        is_confirmed: false,
        is_anonymous: !notification.customer?.name,
        contribution_date: new Date().toISOString(),
        contribution_type: 'BANK',
        extra_info: `EasyPay ${notification.method.toUpperCase()} - Auth ID: ${notification.authorisation?.id || notification.id}`,
        transaction_key: notification.key,
        easypay_id: notification.authorisation?.id || notification.id,
        payment_method: toPaymentMethod(notification.method),
      },
    });
  } catch (error) {
    Sentry.captureException(error);
  }
}

/**
 * Handle transaction/capture notifications (payment captured)
 */
async function handleTransactionNotification(
  notification: EasyPayTransactionNotification
): Promise<void> {
  if (notification.status === 'success') {
    await updateContributionStatus(notification.key, true, notification);
  } else if (notification.status === 'failed') {
    await updateContributionStatus(notification.key, false, notification);
  }
}

/**
 * Update contribution confirmation status by matching the transaction key
 */
async function updateContributionStatus(
  transactionKey: string,
  isConfirmed: boolean,
  notification?: { value?: number; currency?: string }
): Promise<void> {
  try {
    const payload = await getPayloadConfig();

    // Find contribution by the transaction key field
    const contributions = await payload.find({
      collection: CONTRIBUTION_COLLECTION,
      where: {
        transaction_key: {
          equals: transactionKey,
        },
      },
      limit: 1,
    });

    if (contributions.docs.length > 0) {
      const contribution = contributions.docs[0];
      if (!contribution) return;

      // Cross-check before confirming. Authentication here is a single static
      // shared secret that EasyPay sends on every notification and that CI
      // writes into .env — so anyone who obtains it could previously mark any
      // contribution confirmed, and the public transparency total sums `value`
      // over confirmed rows. Only confirm a payment for the amount we asked for.
      if (isConfirmed && !amountMatches(contribution, notification)) {
        Sentry.captureMessage(
          `EasyPay notification amount mismatch for transaction key: ${transactionKey}`,
          {
            level: 'error',
            extra: {
              expectedValue: contribution.value,
              notifiedValue: notification?.value,
              notifiedCurrency: notification?.currency,
            },
          }
        );
        return;
      }

      // Refuse to un-confirm a payment that is already confirmed. `failed`
      // notifications are replayable, and moving a settled donation back out of
      // the published total on a replay is the wrong direction to fail in.
      if (!isConfirmed && contribution.is_confirmed) {
        Sentry.captureMessage(
          `Ignored a 'failed' notification for an already-confirmed contribution: ${transactionKey}`,
          { level: 'warning' }
        );
        return;
      }

      await payload.update({
        collection: CONTRIBUTION_COLLECTION,
        id: contribution.id,
        data: {
          is_confirmed: isConfirmed,
        },
      });
    } else {
      Sentry.captureMessage(`No contribution found for transaction key: ${transactionKey}`);
    }
  } catch (error) {
    Sentry.captureException(error);
  }
}
