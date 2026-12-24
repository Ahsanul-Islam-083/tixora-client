import { ApiError, serverFetch, serverMutation } from '../server';
import { normalizeAttendeePaymentsResponse } from '@/utils/attendeePayments';

export const getMyPayments = async () => {
  const result = await serverFetch('/api/payments/mine');
  const payments = normalizeAttendeePaymentsResponse(result);

  if (!payments) {
    throw new ApiError(
      'Attendee payments response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return payments;
};

export const confirmBookingPayment = async (sessionId) =>
  serverMutation('/api/events/booking', 'POST', { sessionId });

export const confirmPremiumPayment = async (email, sessionId) =>
  serverMutation(
    `/api/users/upgrade-premium/${encodeURIComponent(email)}`,
    'PATCH',
    { sessionId }
  );
