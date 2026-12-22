const AUTH_ERROR_MESSAGES = {
  INVALID_EMAIL_OR_PASSWORD: 'Invalid email or password.',
  USER_ALREADY_EXISTS: 'An account with this email already exists.',
  EMAIL_NOT_VERIFIED: 'Please verify your email before signing in.',
  TOO_MANY_REQUESTS: 'Too many attempts. Please wait a moment and try again.',
  PASSWORD_TOO_SHORT: 'Password is too short.',
  PASSWORD_TOO_LONG: 'Password is too long.',
  INVALID_EMAIL: 'Enter a valid email address.',
};

export const getAuthErrorMessage = (
  error,
  fallback = 'Authentication failed. Please try again.'
) => {
  if (!error) return fallback;

  if (error.code && AUTH_ERROR_MESSAGES[error.code]) {
    return AUTH_ERROR_MESSAGES[error.code];
  }

  if (error.status === 429) {
    return AUTH_ERROR_MESSAGES.TOO_MANY_REQUESTS;
  }

  if (typeof error.message === 'string' && error.message.trim()) {
    return error.message;
  }

  return fallback;
};
