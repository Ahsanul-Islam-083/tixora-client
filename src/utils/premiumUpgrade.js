const MAX_CHECKOUT_URL_LENGTH = 2048;

const normalizeErrorCode = (value) =>
  typeof value === 'string' ? value.trim().toUpperCase() : '';

export const getSafePremiumCheckoutUrl = (value) => {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_CHECKOUT_URL_LENGTH) return null;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (!url.hostname) return null;
    return url.toString();
  } catch {
    return null;
  }
};

export const getPremiumCheckoutUrl = (payload) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return null;
  }

  return getSafePremiumCheckoutUrl(payload.url);
};

export const getPremiumUpgradeError = ({ status, code } = {}) => {
  const normalizedCode = normalizeErrorCode(code);
  const statusCode = Number(status);

  if (normalizedCode === 'UNAUTHORIZED' || statusCode === 401) {
    return {
      code: 'UNAUTHORIZED',
      message: 'Your session has expired. Sign in again to upgrade to Premium.',
      requiresSignIn: true,
    };
  }

  if (normalizedCode === 'ACCOUNT_BLOCKED') {
    return {
      code: 'ACCOUNT_BLOCKED',
      message:
        'Your account has been blocked, so the premium upgrade cannot be started.',
      requiresSignIn: false,
    };
  }

  if (normalizedCode === 'FORBIDDEN_ROLE') {
    return {
      code: 'FORBIDDEN_ROLE',
      message: 'Only organizer accounts can upgrade to Tixora Premium.',
      requiresSignIn: false,
    };
  }

  if (normalizedCode === 'ALREADY_PREMIUM') {
    return {
      code: 'ALREADY_PREMIUM',
      message:
        'Your account is already a Premium Organizer. Refresh your dashboard to see your updated plan.',
      requiresSignIn: false,
    };
  }

  if (
    normalizedCode === 'PAYMENTS_NOT_CONFIGURED' ||
    normalizedCode === 'CHECKOUT_CONFIGURATION_ERROR'
  ) {
    return {
      code: normalizedCode,
      message: 'Premium upgrades are not available right now. Please try again later.',
      requiresSignIn: false,
    };
  }

  if (normalizedCode === 'INVALID_CHECKOUT_RESPONSE') {
    return {
      code: 'INVALID_CHECKOUT_RESPONSE',
      message:
        'We received an unexpected response while starting checkout. Please try again.',
      requiresSignIn: false,
    };
  }

  if (normalizedCode === 'NETWORK_ERROR') {
    return {
      code: 'NETWORK_ERROR',
      message:
        'Unable to reach the Tixora server. Check your connection and try again.',
      requiresSignIn: false,
    };
  }

  if (
    normalizedCode === 'INVALID_JSON' ||
    normalizedCode === 'INVALID_CHECKOUT_TYPE' ||
    statusCode === 400
  ) {
    return {
      code: normalizedCode || 'INVALID_REQUEST',
      message:
        'We could not start your upgrade because the request was invalid. Refresh the page and try again.',
      requiresSignIn: false,
    };
  }

  return {
    code: normalizedCode || 'CHECKOUT_ERROR',
    message: 'We could not start your premium upgrade right now. Please try again.',
    requiresSignIn: false,
  };
};
