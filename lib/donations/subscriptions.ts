import * as Sentry from '@sentry/nextjs';
import type { BasePayload } from 'payload';
import { withLock } from '@/lib/keyedLock';
import { getSubscription } from '@/utils/payment/easypay';

const CONTRIBUTION_COLLECTION = 'contributions';

/**
 * Records every charge of a recurring donation as its own confirmed
 * contribution, so the public total counts each month and not just the first.
 *
 * The notification only says which subscription to look at; the charges come from
 * EasyPay's API. The row created when the donor signed up becomes the first charge,
 * and each later one gets a new row carrying the charge's id in `easypay_id`.
 * That makes this safe to repeat, and it also fills in charges missed earlier.
 *
 * Throws when EasyPay or the database can't be reached, so the webhook can ask
 * for the notification to be sent again.
 */
export const recordSubscriptionCharges = (
  payload: BasePayload,
  subscriptionId: string,
  transactionKey: string
) =>
  withLock(`subscription:${transactionKey}`, async () => {
    const subscription = await getSubscription(subscriptionId);
    if (subscription.key !== transactionKey) {
      Sentry.captureMessage(`EasyPay subscription does not match key: ${transactionKey}`, 'error');
      return;
    }

    const { docs } = await payload.find({
      collection: CONTRIBUTION_COLLECTION,
      where: { transaction_key: { equals: transactionKey } },
      sort: 'createdAt',
      pagination: false,
      depth: 0,
    });
    const signUp = docs[0];

    const charges = (subscription.transactions ?? [])
      .filter((charge) => Number(charge.values?.paid) > 0)
      .sort((a, b) => a.date.localeCompare(b.date));
    const recorded = new Set(docs.map((doc) => doc.easypay_id));

    // At sign-up `easypay_id` holds the transaction key: the row has no charge yet.
    let freeRow = signUp?.easypay_id === transactionKey ? signUp : undefined;

    for (const charge of charges) {
      if (recorded.has(charge.id)) continue;

      const data = {
        value: Number(charge.values.paid),
        contribution_date: new Date(charge.date).toISOString(),
        easypay_id: charge.id,
        is_confirmed: true,
      };
      if (freeRow) {
        await payload.update({ collection: CONTRIBUTION_COLLECTION, id: freeRow.id, data });
        freeRow = undefined;
        continue;
      }
      const donor = signUp ? signUp.donor : subscription.customer?.name;
      await payload.create({
        collection: CONTRIBUTION_COLLECTION,
        data: {
          ...data,
          donor,
          is_anonymous: signUp ? signUp.is_anonymous : !donor,
          contribution_type: signUp?.contribution_type ?? 'BANK',
          transaction_key: transactionKey,
          payment_method: 'CC',
          extra_info: { subscription: true, subscription_id: subscription.id },
        },
      });
    }
  });
