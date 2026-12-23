import 'server-only';

import Stripe from 'stripe';

const secretKey = (process.env.STRIPE_SECRET_KEY || '').trim();

export const stripe = secretKey ? new Stripe(secretKey) : null;
