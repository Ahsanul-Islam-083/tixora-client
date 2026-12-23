import { ApiError, serverFetch } from '../server';
import { isValidEventId } from '@/utils/eventDetails';
import { normalizeMyEventsResponse } from '@/utils/manageEvents';

export const myEvents = async () => {
  const result = await serverFetch('/api/events/mine');
  const events = normalizeMyEventsResponse(result);

  if (!events) {
    throw new ApiError(
      'Events response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return events;
};
export const fetchEventById = async (id) => {
  const eventId = typeof id === 'string' ? id.trim() : '';
  if (!isValidEventId(eventId)) {
    throw new ApiError('Event not found.', 404, 'NOT_FOUND');
  }

  let result;
  try {
    result = await serverFetch(`/api/events/${encodeURIComponent(eventId)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) {
      throw new ApiError('Event not found.', 404, 'NOT_FOUND');
    }
    throw error;
  }

  const event = result?.event;
  if (
    !event ||
    typeof event !== 'object' ||
    Array.isArray(event) ||
    typeof event._id !== 'string' ||
    !event._id.trim()
  ) {
    throw new ApiError(
      'Event response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return event;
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
