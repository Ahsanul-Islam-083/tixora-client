import { ApiError, serverFetch } from '../server';
import { normalizeOrganizerStatsResponse } from '@/utils/organizerStats';
import { normalizeAttendeeStatsResponse } from '@/utils/attendeeStats';

const toCount = (value) => {
  const count = Number(value);
  return Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
};

export const fetchPublicStats = async () => {
  const result = await serverFetch('/api/stats/public');

  if (!result?.stats || typeof result.stats !== 'object') {
    throw new ApiError(
      'Public stats response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return {
    totalEvents: toCount(result.stats.totalEvents),
    totalOrganizations: toCount(result.stats.totalOrganizations),
    totalAttendees: toCount(result.stats.totalAttendees),
    ticketsSold: toCount(result.stats.ticketsSold),
  };
};

export const fetchOrganizerStats = async () => {
  const result = await serverFetch('/api/stats/organizer');
  const stats = normalizeOrganizerStatsResponse(result);

  if (!stats) {
    throw new ApiError(
      'Organizer stats response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return stats;
};

export const fetchAttendeeStats = async () => {
  const result = await serverFetch('/api/stats/attendee');
  const stats = normalizeAttendeeStatsResponse(result);

  if (!stats) {
    throw new ApiError(
      'Attendee stats response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return stats;
};
