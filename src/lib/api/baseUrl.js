const configuredBaseUrl = (
  process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080'
).trim();

export const baseURL = configuredBaseUrl.replace(/\/+$/, '');
