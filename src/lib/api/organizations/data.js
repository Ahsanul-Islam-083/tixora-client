import { ApiError, serverFetch } from '../server';

export const myOrganization = async (email) => {
  const result = await serverFetch(`/api/organization/${email}`);
  console.log(result, 'my Organization');

  return result;
};

export const fetchFeaturedOrganizations = async (limit = 4) => {
  const params = new URLSearchParams({ limit: String(limit) });
  const result = await serverFetch(
    `/api/organizations/featured?${params.toString()}`
  );

  if (!Array.isArray(result?.organizations)) {
    throw new ApiError(
      'Featured organizations response was invalid.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return result.organizations;
};
