export const ADMIN_USERS_PAGE_SIZE = 10;

export const ADMIN_USER_ROLES = ["attendee", "organizer", "admin"];

export const ADMIN_USERS_SORTS = [
  "newest",
  "oldest",
  "name_asc",
  "email_asc",
];

export const ADMIN_USER_ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "attendee", label: "Attendee" },
  { value: "organizer", label: "Organizer" },
  { value: "admin", label: "Admin" },
];

export const ADMIN_USER_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "false", label: "Active" },
  { value: "true", label: "Blocked" },
];

export const ADMIN_USERS_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "email_asc", label: "Email: A to Z" },
];

const USER_ID_PATTERN = /^[a-f\d]{24}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLE_VALUES = new Set(ADMIN_USER_ROLES);
const SORT_VALUES = new Set(ADMIN_USERS_SORTS);
const ROLE_LABELS = {
  attendee: "Attendee",
  organizer: "Organizer",
  admin: "Admin",
};
const MAX_SEARCH_LENGTH = 100;
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const isPlainObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const asString = (value) => {
  if (Array.isArray(value)) return asString(value[0]);
  return typeof value === "string" ? value : "";
};

const cleanText = (value, maxLength = 255) => {
  if (typeof value !== "string") return "";
  const compact = value.replace(/\s+/g, " ").trim();
  if (!compact) return "";
  return compact.length > maxLength
    ? compact.slice(0, maxLength).trim()
    : compact;
};

const toIsoDate = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const toPositiveInteger = (value) => {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    return null;
  }
  return value;
};

const toNonNegativeInteger = (value) => {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    return null;
  }
  return value;
};

const normalizeSearch = (value) =>
  cleanText(asString(value), MAX_SEARCH_LENGTH);

const normalizePage = (value) => {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
};

export const isValidAdminUserId = (value) =>
  typeof value === "string" && USER_ID_PATTERN.test(value.trim());

export const normalizeAdminUserRole = (value) => {
  const role = asString(value).trim().toLowerCase();
  return ROLE_VALUES.has(role) ? role : null;
};

export const getSafeAdminUserImageUrl = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
};

export const normalizeAdminUser = (raw) => {
  if (!isPlainObject(raw)) return null;

  const id = typeof raw.id === "string" ? raw.id.trim() : "";
  if (!isValidAdminUserId(id)) return null;

  const email = cleanText(raw.email, 254);
  if (!email || !EMAIL_PATTERN.test(email)) return null;

  const name = cleanText(raw.name, 120) || email;
  const role = normalizeAdminUserRole(raw.role ?? "attendee");
  if (!role) return null;
  if (typeof raw.isBlocked !== "boolean") return null;
  if (typeof raw.isPremium !== "boolean") return null;

  return {
    id,
    name,
    email,
    image: getSafeAdminUserImageUrl(raw.image),
    role,
    isBlocked: raw.isBlocked,
    isPremium: raw.isPremium,
    createdAt: toIsoDate(raw.createdAt),
    updatedAt: toIsoDate(raw.updatedAt),
  };
};

export const normalizeAdminUsersResponse = (result) => {
  if (!isPlainObject(result) || !Array.isArray(result.users)) return null;

  const rawPagination = result.pagination;
  if (!isPlainObject(rawPagination)) return null;

  const page = toPositiveInteger(rawPagination.page);
  const limit = toPositiveInteger(rawPagination.limit);
  const total = toNonNegativeInteger(rawPagination.total);
  const pages = toNonNegativeInteger(rawPagination.pages);

  if (page === null || limit === null || total === null || pages === null) {
    return null;
  }
  if (limit > 50) return null;

  const expectedPages = total === 0 ? 0 : Math.ceil(total / limit);
  if (pages !== expectedPages) return null;

  const hasNextPage = rawPagination.hasNextPage;
  const hasPrevPage = rawPagination.hasPrevPage;
  if (typeof hasNextPage !== "boolean" || typeof hasPrevPage !== "boolean") {
    return null;
  }
  if (hasNextPage !== (page < pages)) return null;
  if (hasPrevPage !== (page > 1 && pages > 0)) return null;

  if (result.users.length > limit) return null;
  if (total === 0 && result.users.length > 0) return null;
  if (page > pages && result.users.length > 0) return null;

  const users = [];
  const seenIds = new Set();

  for (const raw of result.users) {
    const user = normalizeAdminUser(raw);
    if (!user) return null;

    const normalizedId = user.id.toLowerCase();
    if (seenIds.has(normalizedId)) return null;
    seenIds.add(normalizedId);
    users.push(user);
  }

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages,
      hasNextPage,
      hasPrevPage,
    },
  };
};

export const normalizeAdminUserMutationResponse = (
  result,
  { expectedId, expectedRole, expectedBlocked } = {}
) => {
  if (!isPlainObject(result)) return null;

  const user = normalizeAdminUser(result.user);
  if (!user || !isValidAdminUserId(expectedId)) return null;
  if (user.id.toLowerCase() !== expectedId.trim().toLowerCase()) return null;

  if (expectedRole !== undefined) {
    const role = normalizeAdminUserRole(expectedRole);
    if (!role || user.role !== role) return null;
  }

  if (expectedBlocked !== undefined) {
    if (typeof expectedBlocked !== "boolean") return null;
    if (user.isBlocked !== expectedBlocked) return null;
  }

  return user;
};

export const normalizeAdminUsersFilters = (filters = {}) => {
  const source = isPlainObject(filters) ? filters : {};

  const rawRole = asString(source.role).trim().toLowerCase();
  const role = ROLE_VALUES.has(rawRole) ? rawRole : "all";

  let blocked = "all";
  if (source.blocked === true || source.blocked === "true") {
    blocked = "true";
  } else if (source.blocked === false || source.blocked === "false") {
    blocked = "false";
  }

  const rawSort = asString(source.sort).trim().toLowerCase();
  const sort = SORT_VALUES.has(rawSort) ? rawSort : "newest";

  return {
    search: normalizeSearch(source.search),
    role,
    blocked,
    sort,
    page: normalizePage(source.page),
    limit: ADMIN_USERS_PAGE_SIZE,
  };
};

export const parseAdminUsersSearchParams = (searchParams = {}) =>
  normalizeAdminUsersFilters(searchParams);

export const hasActiveAdminUserFilters = (filters = {}) => {
  const normalized = normalizeAdminUsersFilters(filters);
  return Boolean(
    normalized.search ||
      normalized.role !== "all" ||
      normalized.blocked !== "all"
  );
};

export const adminUserMatchesFilters = (user, filters = {}) => {
  if (!user) return false;
  const normalized = normalizeAdminUsersFilters(filters);

  if (normalized.role !== "all" && user.role !== normalized.role) {
    return false;
  }

  if (
    normalized.blocked !== "all" &&
    user.isBlocked !== (normalized.blocked === "true")
  ) {
    return false;
  }

  if (!normalized.search) return true;
  const query = normalized.search.toLowerCase();

  return [user.name, user.email].some(
    (value) => typeof value === "string" && value.toLowerCase().includes(query)
  );
};

export const buildAdminUsersApiPath = (filters = {}) => {
  const normalized = normalizeAdminUsersFilters(filters);
  const params = new URLSearchParams();

  if (normalized.search) params.set("search", normalized.search);
  if (normalized.role !== "all") params.set("role", normalized.role);
  if (normalized.blocked !== "all") params.set("blocked", normalized.blocked);
  params.set("sort", normalized.sort);
  params.set("page", String(normalized.page));
  params.set("limit", String(normalized.limit));

  return `/api/admin/users?${params.toString()}`;
};

export const buildAdminUsersHref = (filters = {}, overrides = {}) => {
  const merged = normalizeAdminUsersFilters({
    ...(isPlainObject(filters) ? filters : {}),
    ...(isPlainObject(overrides) ? overrides : {}),
  });
  const params = new URLSearchParams();

  if (merged.search) params.set("search", merged.search);
  if (merged.role !== "all") params.set("role", merged.role);
  if (merged.blocked !== "all") params.set("blocked", merged.blocked);
  if (merged.sort !== "newest") params.set("sort", merged.sort);
  if (merged.page > 1) params.set("page", String(merged.page));

  const query = params.toString();
  return query ? `/dashboard/admin/users?${query}` : "/dashboard/admin/users";
};

export const formatAdminUserRole = (value) => {
  const role = typeof value === "string" ? value.trim().toLowerCase() : "";
  return ROLE_LABELS[role] || "Unknown";
};

export const formatAdminUserAccessStatus = (isBlocked) =>
  isBlocked ? "Blocked" : "Active";

export const formatAdminUserDate = (value) => {
  if (!value) return "Not available";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return dateFormatter.format(date);
};

export const getAdminUsersLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so the user list cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can manage users.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading users. Please try again.";
  }

  if (status === 400 || code === "VALIDATION_ERROR") {
    return "We couldn't load users with those filters. Clear the filters and try again.";
  }

  return "We couldn't load users right now. Please try again.";
};

export const getAdminUserRoleError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again to update user roles.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so you cannot update user roles.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can update user roles.";
  }

  if (code === "CANNOT_CHANGE_OWN_ROLE") {
    return "You cannot change your own admin role.";
  }

  if (code === "LAST_ADMIN") {
    return "The last admin account cannot be demoted. Promote another user to admin first.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This user no longer exists. Refresh the list to see the latest users.";
  }

  if (code === "INVALID_ID") {
    return "This user reference is invalid. Refresh the page and try again.";
  }

  if (status === 400 || code === "VALIDATION_ERROR" || code === "INVALID_ROLE") {
    return "Select a valid role and try again.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "This user's role may have been updated, but the response could not be verified. Refresh the page to confirm.";
  }

  return "We couldn't update this user's role right now. Please try again.";
};

export const getAdminUserBlockError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again to update user access.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so you cannot update user access.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can update user access.";
  }

  if (code === "CANNOT_BLOCK_SELF") {
    return "You cannot block your own admin account.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This user no longer exists. Refresh the list to see the latest users.";
  }

  if (code === "INVALID_ID") {
    return "This user reference is invalid. Refresh the page and try again.";
  }

  if (
    status === 400 ||
    code === "VALIDATION_ERROR" ||
    code === "INVALID_BLOCK_STATE"
  ) {
    return "Select a valid access status and try again.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "This user's access may have been updated, but the response could not be verified. Refresh the page to confirm.";
  }

  return "We couldn't update this user's access right now. Please try again.";
};
