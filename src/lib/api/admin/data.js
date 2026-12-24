import { ApiError, serverFetch } from "../server";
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
