import { ApiError, serverFetch } from "../server";
import {
  buildAdminBookingsApiPath,
  normalizeAdminBookingsResponse,
} from "@/utils/adminBookings";
import {
  buildAdminEventsApiPath,
  normalizeAdminEventsResponse,
} from "@/utils/adminEvents";
import {
  buildAdminPaymentsApiPath,
  normalizeAdminPaymentsResponse,
} from "@/utils/adminPayments";
import { normalizeAdminStatsResponse } from "@/utils/adminStats";
import {
  buildAdminUsersApiPath,
  normalizeAdminUsersResponse,
} from "@/utils/adminUsers";

export const fetchAdminStats = async () => {
  const result = await serverFetch("/api/admin/stats");
  const stats = normalizeAdminStatsResponse(result);

  if (!stats) {
    throw new ApiError(
      "Admin stats response was invalid.",
      502,
      "INVALID_RESPONSE"
    );
  }

  return stats;
};

export const getAdminUsers = async (filters = {}) => {
  const result = await serverFetch(buildAdminUsersApiPath(filters));
  const data = normalizeAdminUsersResponse(result);

  if (!data) {
    throw new ApiError(
      "Admin users response was invalid.",
      502,
      "INVALID_RESPONSE"
    );
  }

  return data;
};

export const getAdminEvents = async (filters = {}) => {
  const result = await serverFetch(buildAdminEventsApiPath(filters));
  const data = normalizeAdminEventsResponse(result);

  if (!data) {
    throw new ApiError(
      "Admin events response was invalid.",
      502,
      "INVALID_RESPONSE"
    );
  }

  return data;
};

export const getAdminPayments = async (filters = {}) => {
  const result = await serverFetch(buildAdminPaymentsApiPath(filters));
  const data = normalizeAdminPaymentsResponse(result);

  if (!data) {
    throw new ApiError(
      "Admin payments response was invalid.",
      502,
      "INVALID_RESPONSE"
    );
  }

  return data;
};

export const getAdminBookings = async (filters = {}) => {
  const result = await serverFetch(buildAdminBookingsApiPath(filters));
  const data = normalizeAdminBookingsResponse(result);

  if (!data) {
    throw new ApiError(
      "Admin bookings response was invalid.",
      502,
      "INVALID_RESPONSE"
    );
  }

  return data;
};
