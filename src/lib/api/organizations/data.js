import { ApiError, serverFetch } from "../server";
import { normalizeOrganizationRecord } from "@/utils/organization";

const INVALID_ORGANIZATION_RESPONSE = () =>
  new ApiError(
    "Organization response was invalid.",
    502,
    "INVALID_RESPONSE"
  );

export const getMyOrganization = async () => {
  const result = await serverFetch("/api/organizations/my");

  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result) ||
    !Object.prototype.hasOwnProperty.call(result, "organization")
  ) {
    throw INVALID_ORGANIZATION_RESPONSE();
  }

  if (result.organization === null) return null;

  const organization = normalizeOrganizationRecord(result.organization);
  if (!organization) throw INVALID_ORGANIZATION_RESPONSE();

  return organization;
};

export const fetchFeaturedOrganizations = async (limit = 4) => {
  const params = new URLSearchParams({ limit: String(limit) });
  const result = await serverFetch(
    `/api/organizations/featured?${params.toString()}`
  );

  if (!Array.isArray(result?.organizations)) {
    throw new ApiError(
      "Featured organizations response was invalid.",
      502,
      "INVALID_RESPONSE"
    );
  }

  return result.organizations;
};
