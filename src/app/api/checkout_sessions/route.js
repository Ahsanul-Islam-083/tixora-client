import { NextResponse } from 'next/server';

import { getUser } from '@/lib/api/session';
import { ApiError } from '@/lib/api/server';
import { fetchEventById } from '@/lib/api/events/data';
import { stripe } from '@/lib/stripe';
import {
  buildSubscriptionCheckoutParams,
  buildTicketCheckoutParams,
  parseCheckoutRequest,
} from '@/utils/checkoutSession';

const errorResponse = (status, code, message) =>
  NextResponse.json({ code, message }, { status });

const PAYMENTS_NOT_CONFIGURED_MESSAGE =
  'Online payments are not configured yet. Please try again later.';

const toHttpOrigin = (value) => {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.origin
      : null;
  } catch {
    return null;
  }
};

const getSiteOrigin = (request) =>
  toHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL) ||
  toHttpOrigin(process.env.BETTER_AUTH_URL) ||
  toHttpOrigin(request?.url);

const getTicketEvent = async (eventId, quantity) => {
  let event;
  try {
    event = await fetchEventById(eventId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return {
        error: {
          status: 404,
          code: 'EVENT_NOT_AVAILABLE',
          message: 'This event is no longer available for booking.',
        },
      };
    }

    if (error instanceof ApiError) {
      return {
        error: {
          status: error.status === 503 ? 503 : 502,
          code: 'EVENT_SERVICE_UNAVAILABLE',
          message:
            'Unable to verify this event right now. Please try again shortly.',
        },
      };
    }

    throw error;
  }

  if (String(event._id).toLowerCase() !== eventId.toLowerCase()) {
    return {
      error: {
        status: 502,
        code: 'INVALID_EVENT_RESPONSE',
        message:
          'Unable to verify this event right now. Please try again shortly.',
      },
    };
  }

  const price = Number(event.price);
  const capacity = Number(event.capacity);
  const eventTime = new Date(event.date).getTime();

  if (
    typeof event.title !== 'string' ||
    !event.title.trim() ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 100000 ||
    !Number.isInteger(capacity) ||
    capacity < 0 ||
    !Number.isFinite(eventTime)
  ) {
    return {
      error: {
        status: 502,
        code: 'INVALID_EVENT_RESPONSE',
        message:
          'Unable to verify this event right now. Please try again shortly.',
      },
    };
  }

  if (eventTime <= Date.now()) {
    return {
      error: {
        status: 409,
        code: 'EVENT_ENDED',
        message: 'This event has already taken place. Ticket sales are closed.',
      },
    };
  }

  if (capacity < quantity) {
    return {
      error: {
        status: 409,
        code: 'INSUFFICIENT_CAPACITY',
        message:
          capacity === 0
            ? 'This event is sold out.'
            : `Only ${capacity} ${capacity === 1 ? 'seat is' : 'seats are'} left for this event.`,
      },
    };
  }

  return { event };
};

export async function POST(req) {
  try {
    const user = await getUser();

    if (!user) {
      return errorResponse(
        401,
        'UNAUTHORIZED',
        'Please sign in to continue to checkout.'
      );
    }

    if (user.isBlocked) {
      return errorResponse(
        403,
        'ACCOUNT_BLOCKED',
        'Your account has been blocked by an administrator.'
      );
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return errorResponse(400, 'INVALID_JSON', 'Invalid request body.');
    }

    const parsed = parseCheckoutRequest(body);
    if (parsed.error) {
      return errorResponse(
        parsed.error.status,
        parsed.error.code,
        parsed.error.message
      );
    }

    const currentRole = user.role || 'attendee';
    const isSubscription = parsed.data.type === 'subscription';

    if (isSubscription && currentRole !== 'organizer') {
      return errorResponse(
        403,
        'FORBIDDEN_ROLE',
        'Only organizer accounts can upgrade to premium.'
      );
    }

    if (isSubscription && user.isPremium) {
      return errorResponse(
        409,
        'ALREADY_PREMIUM',
        'Your organizer account is already Premium.'
      );
    }

    if (!isSubscription && currentRole !== 'attendee') {
      return errorResponse(
        403,
        'FORBIDDEN_ROLE',
        'Only attendee accounts can book event tickets.'
      );
    }

    if (!stripe) {
      return errorResponse(
        503,
        'PAYMENTS_NOT_CONFIGURED',
        PAYMENTS_NOT_CONFIGURED_MESSAGE
      );
    }

    const origin = getSiteOrigin(req);
    if (!origin) {
      return errorResponse(
        500,
        'CHECKOUT_CONFIGURATION_ERROR',
        'Checkout is not configured correctly. Please try again later.'
      );
    }

    let sessionParams;

    if (isSubscription) {
      const priceId = (process.env.STRIPE_PREMIUM_PRICE_ID || '').trim();
      if (!priceId) {
        return errorResponse(
          503,
          'PAYMENTS_NOT_CONFIGURED',
          PAYMENTS_NOT_CONFIGURED_MESSAGE
        );
      }

      sessionParams = buildSubscriptionCheckoutParams({
        user,
        priceId,
        origin,
      });
    } else {
      const eventResult = await getTicketEvent(
        parsed.data.eventId,
        parsed.data.quantity
      );
      if (eventResult.error) {
        const { status, code, message } = eventResult.error;
        return errorResponse(status, code, message);
      }

      sessionParams = buildTicketCheckoutParams({
        event: eventResult.event,
        user,
        quantity: parsed.data.quantity,
        origin,
      });
    }

    let session;
    try {
      session = await stripe.checkout.sessions.create(sessionParams);
    } catch (error) {
      console.error(
        'Stripe checkout session creation failed:',
        error?.type || error?.code || 'provider_error'
      );
      return errorResponse(
        502,
        'PAYMENT_PROVIDER_ERROR',
        'Unable to start checkout right now. Please try again.'
      );
    }

    if (typeof session?.url !== 'string' || !session.url.trim()) {
      console.error('Stripe checkout session did not include a URL.');
      return errorResponse(
        502,
        'PAYMENT_PROVIDER_ERROR',
        'Unable to start checkout right now. Please try again.'
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error(
      'Checkout route failed:',
      error?.message || 'Unexpected checkout error'
    );
    return errorResponse(
      500,
      'CHECKOUT_ERROR',
      'Unable to start checkout right now. Please try again.'
    );
  }
}
