import { serverFetch, serverMutation } from '../server';

export const fethMyPayments = async (email) => {
  const result = await serverFetch(`/api/payment/${email}`);
  return result;
};

export const confirmBookingPayment = async (sessionId) =>
  serverMutation('/api/events/booking', 'POST', { sessionId });

export const confirmPremiumPayment = async (email, sessionId) =>
  serverMutation(
    `/api/users/upgrade-premium/${encodeURIComponent(email)}`,
    'PATCH',
    { sessionId }
  );
