export const TICKET_CHECKOUT_LIMIT = 10;

const EVENT_ID_PATTERN = /^[a-f\d]{24}$/i;

export const isValidEventId = (value) =>
  typeof value === 'string' && EVENT_ID_PATTERN.test(value.trim());

export const getSafeImageUrl = (value) => {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.toString()
      : null;
  } catch {
    return null;
  }
};

export const getEventBookingAvailability = ({
  date,
  capacity,
  now = Date.now(),
} = {}) => {
  const eventDate = date instanceof Date ? date : new Date(date);
  const eventTime = eventDate.getTime();
  const isEnded = !Number.isFinite(eventTime) || eventTime <= now;

  const numericCapacity = Number(capacity);
  const availableSeats =
    Number.isFinite(numericCapacity) && numericCapacity > 0
      ? Math.floor(numericCapacity)
      : 0;
  const isSoldOut = availableSeats === 0;
  const maxQuantity =
    isEnded || isSoldOut
      ? 0
      : Math.min(TICKET_CHECKOUT_LIMIT, availableSeats);

  return {
    availableSeats,
    isEnded,
    isSoldOut,
    canBook: !isEnded && !isSoldOut,
    maxQuantity,
  };
};

export const normalizeTicketQuantity = (
  value,
  maxQuantity = TICKET_CHECKOUT_LIMIT
) => {
  const numericMax = Number(maxQuantity);
  const allowedMax =
    Number.isFinite(numericMax) && numericMax > 0
      ? Math.min(TICKET_CHECKOUT_LIMIT, Math.floor(numericMax))
      : 0;

  if (allowedMax === 0) return 0;

  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 1;

  return Math.min(allowedMax, Math.max(1, Math.trunc(numericValue)));
};
