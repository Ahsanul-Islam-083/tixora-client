import { ApiError, serverFetch } from '../server';

export const myEvents = async (email) => {
  //   console.log(email, 'email');

  const result = await serverFetch(`/api/events/${email}`);
  //   console.log(result, 'my events');

  return result;
};
export const fetchEvents = async (query = new URLSearchParams()) => {
  const params =
    query instanceof URLSearchParams ? query : new URLSearchParams(query || {});
  const result = await serverFetch(`/api/events?${params.toString()}`);
  const pagination = result?.pagination;

  const isValidPagination =
    pagination &&
    typeof pagination === 'object' &&
    Number.isInteger(pagination.page) &&
    pagination.page >= 1 &&
    Number.isInteger(pagination.limit) &&
    pagination.limit >= 1 &&
    Number.isInteger(pagination.total) &&
    pagination.total >= 0 &&
    Number.isInteger(pagination.pages) &&
    pagination.pages >= 0;

  if (!Array.isArray(result?.events) || !isValidPagination) {
    throw new ApiError(
      'Events response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return {
    events: result.events,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      pages: pagination.pages,
      hasNextPage:
        typeof pagination.hasNextPage === 'boolean'
          ? pagination.hasNextPage
          : pagination.page < pagination.pages,
      hasPrevPage:
        typeof pagination.hasPrevPage === 'boolean'
          ? pagination.hasPrevPage
          : pagination.page > 1 && pagination.pages > 0,
    },
  };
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
