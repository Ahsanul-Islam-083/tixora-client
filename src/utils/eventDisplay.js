const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

const parseEventDate = (value) => {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatEventDate = (value, { includeTime = false } = {}) => {
  const date = parseEventDate(value);
  if (!date) return 'Date announced soon';

  return (includeTime ? dateTimeFormatter : dateFormatter).format(date);
};

export const formatEventPrice = (value) => {
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0) return 'Price unavailable';
  if (price === 0) return 'Free';

  return currencyFormatter.format(price);
};

export const formatEventCapacity = (value) => {
  const capacity = Number(value);
  if (!Number.isFinite(capacity) || capacity < 0) return null;
  if (capacity === 0) return 'Sold out';
  if (capacity === 1) return '1 seat left';

  return `${Math.trunc(capacity).toLocaleString('en-US')} seats left`;
};

export const getSafeExternalUrl = (value) => {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith("//")) return null;

  try {
    const hasProtocol = /^[a-z][a-z\d+.-]*:/i.test(trimmed);
    const url = new URL(hasProtocol ? trimmed : `https://${trimmed}`);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch {
    return null;
  }
};
