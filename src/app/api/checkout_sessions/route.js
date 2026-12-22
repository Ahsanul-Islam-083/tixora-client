import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

import { stripe } from '../../../lib/stripe';
import { getUser } from '@/lib/api/session';

const errorResponse = (code, message, status) =>
  NextResponse.json({ code, message }, { status });

export async function POST(req) {
  try {
    const user = await getUser();

    if (!user) {
      return errorResponse(
        'UNAUTHORIZED',
        'Please sign in to continue to checkout.',
        401
      );
    }

    if (user.isBlocked) {
      return errorResponse(
        'ACCOUNT_BLOCKED',
        'Your account has been blocked by an administrator.',
        403
      );
    }

    const headersList = await headers();
    const origin = headersList.get('origin');
    const body = await req.json();
    const { type } = body;
    const currentRole = user.role || 'attendee';
    const isSubscription = type === 'subscription';

    if (isSubscription && currentRole !== 'organizer') {
      return errorResponse(
        'FORBIDDEN_ROLE',
        'Only organizer accounts can upgrade to premium.',
        403
      );
    }

    if (!isSubscription && currentRole !== 'attendee') {
      return errorResponse(
        'FORBIDDEN_ROLE',
        'Only attendee accounts can book event tickets.',
        403
      );
    }

    let lineObj;
    let metaObj = {};

    if (isSubscription) {
      lineObj = {
        price: 'price_1TgpUbKExS1h0fIImDNtiaU2',
        quantity: 1,
      };
    } else {
      lineObj = {
        price_data: {
          currency: 'usd',
          unit_amount: body?.ticketPrice * 100,
          product_data: {
            name: body?.eventTitle,
          },
        },
        quantity: body?.quantity,
      };

      metaObj = {
        email: user?.email || '',
        userId: user?.id || '',
        eventId: body?.eventId || '',
        paymentType: type,
        eventTitle: body?.eventTitle || '',
        amount: parseFloat(body?.ticketPrice).toFixed(2) * body?.quantity,
        quantity: body?.quantity,
      };
    }

    const successUrl = isSubscription
      ? `${origin}/dashboard/organizer/premium-success?session_id={CHECKOUT_SESSION_ID}`
      : `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`;

    const session = await stripe.checkout.sessions.create({
      customer_email: user.email,
      line_items: [lineObj],
      metadata: metaObj,
      mode: isSubscription ? 'subscription' : 'payment',
      success_url: successUrl,
      cancel_url: `${origin}/cancel?session_id={CHECKOUT_SESSION_ID}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return errorResponse('INVALID_JSON', 'Invalid request body.', 400);
    }

    const status = Number.isInteger(err?.statusCode) ? err.statusCode : 500;
    return NextResponse.json(
      {
        code: err?.code || 'CHECKOUT_ERROR',
        message:
          status >= 500
            ? 'Unable to start checkout right now. Please try again.'
            : err?.message || 'Unable to start checkout.',
      },
      { status }
    );
  }
}
