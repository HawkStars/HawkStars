import { SinglePaymentQuery } from '@/types/payment/easypay';
import { checkEasyPaySetup, easyPayFetch } from '@/utils/payment/easypay';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { getPayloadConfig } from '@/lib/payload/server';
import { checkRateLimit, getClientIp } from '@/utils/rateLimit';
import { captureSentryMessage } from '@/lib/sentry/logs';
import * as Sentry from '@sentry/nextjs';

const CONTRIBUTION_COLLECTION = 'contributions';

export async function POST(request: Request) {
  const { allowed, retryAfter } = checkRateLimit(`donate:${getClientIp(request)}`, {
    limit: 10,
    windowMs: 60_000,
  });
  if (!allowed) {
    return Response.json({}, { status: 429, headers: { 'Retry-After': String(retryAfter) } });
  }

  try {
    checkEasyPaySetup();

    const body = await request.json();
    if (!body) return Response.json({}, { status: 400 });

    const requestBody = prepareEasyPayRequestBody(body);

    const response = await easyPayFetch('/single', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const error = await response.json();
      captureSentryMessage('EasyPay single payment error:', 'info', {
        status: response.status,
        text: error.message,
      });

      return Response.json({ error: 'Error processing payment' }, { status: response.status });
    }

    const data = await response.json();

    try {
      const payload = await getPayloadConfig();
      await payload.create({
        collection: CONTRIBUTION_COLLECTION,
        data: {
          donor: requestBody.customer?.name,
          contribution_type: 'BANK',
          value: requestBody.value,
          contribution_date: new Date().toISOString(),
          is_confirmed: false,
          easypay_id: requestBody.key,
          transaction_key: requestBody.key,
          payment_method: requestBody.method,
          extra_info: {
            ...data,
          },
        },
      });
    } catch (dbError) {
      // The payment exists at EasyPay at this point; failing the request would hide the
      // Multibanco reference from the donor and invite them to pay twice. Record it
      // loudly instead, as /api/subscription does.
      Sentry.captureException(dbError, {
        extra: { transactionKey: requestBody.key, stage: 'donation-contribution-create' },
      });
    }

    // Return the EasyPay response — the donation widget needs it (e.g. the
    // Multibanco entity/reference shown on the "done" step).
    return Response.json(data, { status: 200 });
  } catch (e: unknown) {
    Sentry.captureException(e);
    if (e instanceof z.ZodError) {
      return Response.json(
        { error: 'Invalid request data', details: 'Request Validation error' },
        { status: 400 }
      );
    }
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function prepareEasyPayRequestBody(body: Record<string, unknown>): SinglePaymentQuery {
  const schema = z.object({
    // Cap the amount so a forged/abusive request can't attempt an absurd charge.
    value: z.coerce.number().positive().max(50_000),
    paymentType: z.enum(['CC', 'MB', 'MBW']),
    email: z.email(),
    name: z.string().min(1).max(120),
    currency: z.enum(['EUR']).default('EUR'),
    phone_number: z.string().max(20).optional(),
    phone_indicative: z.string().max(6).optional(),
    reason: z.string().max(255).optional(),
  });

  const parsedBody = schema.parse(body);

  const transactionKey = uuidv4();

  return {
    type: 'sale',
    customer: {
      name: parsedBody.name,
      email: parsedBody.email,
      phone: parsedBody.phone_number,
      phone_indicative: parsedBody.phone_indicative,
      key: parsedBody.email,
      language: 'PT',
    },
    currency: parsedBody.currency,
    key: transactionKey,
    value: parsedBody.value,
    method: parsedBody.paymentType,
    capture: {
      descriptive:
        parsedBody.reason || `Donation - ${parsedBody.name} - ${new Date().toISOString()}`,
      transaction_key: transactionKey,
    },
    notification: {
      customer_method_instructions_email: true,
    },
  };
}
