import { isValidEventId, TICKET_CHECKOUT_LIMIT } from './eventDetails.js';

const INVALID_REQUEST = {
  status: 400,
  code: 'INVALID_REQUEST',
  message: 'Checkout request body must be a JSON object.',
};

const invalidQuantity = {
  status: 400,
  code: 'INVALID_QUANTITY',
  message: `Ticket quantity must be a whole number between 1 and ${TICKET_CHECKOUT_LIMIT}.`,
};

export const parseCheckoutRequest = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: INVALID_REQUEST };
  }

  if (body.type !== undefined && typeof body.type !== 'string') {
    return {
      error: {
        status: 400,
        code: 'INVALID_CHECKOUT_TYPE',
        message: 'Checkout type must be booking or subscription.',
      },
    };
  }

  const type =
    typeof body.type === 'string' && body.type.trim()
      ? body.type.trim()
      : 'booking';

  if (type === 'subscription') {
    return { data: { type } };
  }

  if (type !== 'booking') {
    return {
      error: {
        status: 400,
        code: 'INVALID_CHECKOUT_TYPE',
        message: 'Checkout type must be booking or subscription.',
      },
    };
  }

  const eventId = typeof body.eventId === 'string' ? body.eventId.trim() : '';
  if (!isValidEventId(eventId)) {
    return {
      error: {
        status: 400,
        code: 'INVALID_EVENT_ID',
        message: 'A valid event id is required.',
      },
    };
  }

  if (
    !Number.isInteger(body.quantity) ||
    body.quantity < 1 ||
    body.quantity > TICKET_CHECKOUT_LIMIT
  ) {
    return { error: invalidQuantity };
  }

  return { data: { type, eventId, quantity: body.quantity } };
};

const optionalClientReferenceId = (user) => {
  const value = typeof user?.id === 'string' ? user.id.trim() : '';
  return value ? value.slice(0, 200) : null;
};

export const buildTicketCheckoutParams = ({
  event,
  user,
  quantity,
  origin,
}) => {
  const unitAmount = Math.round(Number(event.price) * 100);
  const totalAmount = ((unitAmount * quantity) / 100).toFixed(2);
  const clientReferenceId = optionalClientReferenceId(user);

  return {
    customer_email: String(user.email || ''),
    ...(clientReferenceId ? { client_reference_id: clientReferenceId } : {}),
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: unitAmount,
          product_data: { name: String(event.title || 'Tixora event') },
        },
        quantity,
      },
    ],
    metadata: {
      email: String(user.email || ''),
      userId: String(user.id || ''),
      eventId: String(event._id || ''),
      paymentType: 'booking',
      eventTitle: String(event.title || ''),
      amount: totalAmount,
      quantity: String(quantity),
    },
    mode: 'payment',
    success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cancel?session_id={CHECKOUT_SESSION_ID}`,
  };
};

export const buildSubscriptionCheckoutParams = ({
  user,
  priceId,
  origin,
}) => {
  const clientReferenceId = optionalClientReferenceId(user);

  return {
    customer_email: String(user.email || ''),
    ...(clientReferenceId ? { client_reference_id: clientReferenceId } : {}),
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: {
      email: String(user.email || ''),
      userId: String(user.id || ''),
      paymentType: 'premium',
    },
    mode: 'subscription',
    success_url: `${origin}/dashboard/organizer/premium-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cancel?session_id={CHECKOUT_SESSION_ID}`,
  };
};
