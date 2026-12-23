import { ApiError, serverFetch } from '../server';

export const myEvents = async (email) => {
  //   console.log(email, 'email');

  const result = await serverFetch(`/api/events/${email}`);
  //   console.log(result, 'my events');

  return result;
};
export const fetchEvents = async (query) => {
  const result = await serverFetch(`/api/events?${query.toString()}`);

  return result;
};
export const fetchFeaturedEvents = async (limit = 6) => {
  const params = new URLSearchParams({ limit: String(limit) });
  const result = await serverFetch(`/api/events/featured?${params.toString()}`);

  if (!Array.isArray(result?.events)) {
    throw new ApiError(
      'Featured events response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return result.events;
};
