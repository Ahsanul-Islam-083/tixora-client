import { baseURL } from './baseUrl';
import { getTokenServer } from '@/lib/getTokenServer';

export class ApiError extends Error {
  constructor(message, status = 500, code = 'API_ERROR', data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

const request = async (path, options = {}) => {
  const token = await getTokenServer();
  const headers = {
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let response;
  try {
    response = await fetch(`${baseURL}${path}`, {
      ...options,
      headers,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(
      'Unable to connect to the Tixora server. Please try again.',
      503,
      'API_UNREACHABLE'
    );
  }

  const text = await response.text().catch(() => '');
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || 'Something went wrong. Please try again.',
      response.status,
      data?.code || 'REQUEST_FAILED',
      data
    );
  }

  return data;
};

export const serverMutation = async (path, method, data) => {
  return request(path, {
    method,
    body: JSON.stringify(data ?? {}),
  });
};

export const deleteMutation = async (path) => {
  return request(path, { method: 'DELETE' });
};

export const serverFetch = async (path) => {
  return request(path);
};
