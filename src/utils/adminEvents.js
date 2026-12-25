export const ADMIN_EVENTS_PAGE_SIZE = 10;

export const ADMIN_EVENT_STATUSES = ["pending", "approved", "rejected"];

export const ADMIN_EVENTS_SORTS = [
  "newest",
  "date_asc",
  "date_desc",
  "price_asc",
  "price_desc",
];

export const ADMIN_EVENT_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export const ADMIN_EVENTS_SORT_OPTIONS = [
  { value: "newest", label: "Newest submitted" },
  { value: "date_asc", label: "Event date: soonest" },
  { value: "date_desc", label: "Event date: latest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const EVENT_ID_PATTERN = /^[a-f\d]{24}$/i;
const STATUS_VALUES = new Set(ADMIN_EVENT_STATUSES);
const SORT_VALUES = new Set(ADMIN_EVENTS_SORTS);
const STATUS_LABELS = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};
const MAX_SEARCH_LENGTH = 100;
const MAX_REASON_LENGTH = 500;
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

export const isValidAdminEventId = (value) =>
  typeof value === "string" && EVENT_ID_PATTERN.test(value.trim());

export const normalizeAdminEventRejectReason = (value) => {
  if (value === undefined || value === null) {
    return { ok: true, reason: "" };
  }
  if (typeof value !== "string") {
    return {
      ok: false,
      message: "Enter a valid rejection reason and try again.",
    };
  }

  const reason = cleanText(value, MAX_REASON_LENGTH + 1);
  if (!reason) return { ok: true, reason: "" };
  if (reason.length < 5) {
    return {
      ok: false,
      message: "Rejection reason must be at least 5 characters when provided.",
    };
  }
  if (reason.length > MAX_REASON_LENGTH) {
    return {
      ok: false,
      message: "Rejection reason must be 500 characters or fewer.",
    };
  }

  return { ok: true, reason };
};

export const normalizeAdminEvent = (raw) => {
  if (!isPlainObject(raw)) return null;

  const id = typeof raw._id === "string" ? raw._id.trim() : "";
  if (!isValidAdminEventId(id)) return null;

  const title = cleanText(raw.title, 120);
  const category = cleanText(raw.category, 50);
  const location = cleanText(raw.location, 100);
  const description = cleanText(raw.description, 5000);
  if (!title || !category || !location || !description) return null;

  const date = toIsoDate(raw.date);
  if (!date) return null;

  const price = Number(raw.price);
  const capacity = Number(raw.capacity);
  if (
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(capacity) ||
    !Number.isInteger(capacity) ||
    capacity < 0
  ) {
    return null;
  }

  const status =
    typeof raw.status === "string" ? raw.status.trim().toLowerCase() : "";
  if (!STATUS_VALUES.has(status)) return null;

  const organizationEmail = cleanText(raw.organizationEmail, 254);
  const organizationName =
    cleanText(raw.organizationName, 150) ||
    organizationEmail ||
    "Tixora Organizer";

  return {
    _id: id,
    title,
    category,
    location,
    description,
    date,
    price: Math.round(price * 100) / 100,
    capacity,
    status,
    organizationEmail,
    organizationName,
    rejectionReason: cleanText(raw.rejectionReason, MAX_REASON_LENGTH),
    createdAt: toIsoDate(raw.createdAt),
    updatedAt: toIsoDate(raw.updatedAt),
    approvedAt: toIsoDate(raw.approvedAt),
    rejectedAt: toIsoDate(raw.rejectedAt),
  };
};

export const normalizeAdminEventsResponse = (result) => {
  if (!isPlainObject(result) || !Array.isArray(result.events)) return null;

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

  if (result.events.length > limit) return null;
  if (total === 0 && result.events.length > 0) return null;
  if (page > pages && result.events.length > 0) return null;

  const events = [];
  const seenIds = new Set();

  for (const raw of result.events) {
    const event = normalizeAdminEvent(raw);
    if (!event) return null;

    const normalizedId = event._id.toLowerCase();
    if (seenIds.has(normalizedId)) return null;
    seenIds.add(normalizedId);
    events.push(event);
  }

  return {
    events,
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

export const normalizeAdminEventMutationResponse = (
  result,
  { expectedId, expectedStatus } = {}
) => {
  if (!isPlainObject(result)) return null;

  const event = normalizeAdminEvent(result.event);
  if (!event || !isValidAdminEventId(expectedId)) return null;
  if (event._id.toLowerCase() !== expectedId.trim().toLowerCase()) return null;
  if (!STATUS_VALUES.has(expectedStatus) || event.status !== expectedStatus) {
    return null;
  }

  return event;
};

export const normalizeAdminEventsFilters = (filters = {}) => {
  const source = isPlainObject(filters) ? filters : {};

  const rawStatus = asString(source.status).trim().toLowerCase();
  const status = STATUS_VALUES.has(rawStatus) ? rawStatus : "all";

  const rawSort = asString(source.sort).trim().toLowerCase();
  const sort = SORT_VALUES.has(rawSort) ? rawSort : "newest";

  return {
    search: normalizeSearch(source.search),
    status,
    sort,
    page: normalizePage(source.page),
    limit: ADMIN_EVENTS_PAGE_SIZE,
  };
};

export const parseAdminEventsSearchParams = (searchParams = {}) =>
  normalizeAdminEventsFilters(searchParams);

export const hasActiveAdminEventFilters = (filters = {}) => {
  const normalized = normalizeAdminEventsFilters(filters);
  return Boolean(normalized.search || normalized.status !== "all");
};

export const adminEventMatchesFilters = (event, filters = {}) => {
  if (!event) return false;
  const normalized = normalizeAdminEventsFilters(filters);

  if (normalized.status !== "all" && event.status !== normalized.status) {
    return false;
  }

  if (!normalized.search) return true;
  const query = normalized.search.toLowerCase();

  return [
    event.title,
    event.organizationName,
    event.organizationEmail,
    event.location,
    event.category,
  ].some(
    (value) => typeof value === "string" && value.toLowerCase().includes(query)
  );
};

export const buildAdminEventsApiPath = (filters = {}) => {
  const normalized = normalizeAdminEventsFilters(filters);
  const params = new URLSearchParams();

  if (normalized.search) params.set("search", normalized.search);
  if (normalized.status !== "all") params.set("status", normalized.status);
  params.set("sort", normalized.sort);
  params.set("page", String(normalized.page));
  params.set("limit", String(normalized.limit));

  return `/api/admin/events?${params.toString()}`;
};

export const buildAdminEventsHref = (filters = {}, overrides = {}) => {
  const merged = normalizeAdminEventsFilters({
    ...(isPlainObject(filters) ? filters : {}),
    ...(isPlainObject(overrides) ? overrides : {}),
  });
  const params = new URLSearchParams();

  if (merged.search) params.set("search", merged.search);
  if (merged.status !== "all") params.set("status", merged.status);
  if (merged.sort !== "newest") params.set("sort", merged.sort);
  if (merged.page > 1) params.set("page", String(merged.page));

  const query = params.toString();
  return query
    ? `/dashboard/admin/events?${query}`
    : "/dashboard/admin/events";
};

export const formatAdminEventStatus = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  return STATUS_LABELS[status] || "Pending";
};

export const formatAdminEventDate = (value) => {
  if (!value) return "Not available";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return dateFormatter.format(date);
};

export const canAdminApproveEvent = (event) =>
  Boolean(event) && event.status !== "approved";

export const canAdminRejectEvent = (event) =>
  Boolean(event) && event.status !== "rejected";

export const getAdminEventsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so the event queue cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can moderate events.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading events. Please try again.";
  }

  if (status === 400 || code === "VALIDATION_ERROR") {
    return "We couldn't load events with those filters. Clear the filters and try again.";
  }

  return "We couldn't load events right now. Please try again.";
};

export const getAdminEventModerationError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again to moderate events.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so events cannot be moderated.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can moderate events.";
  }

  if (status === 409 || code === "INVALID_EVENT_TRANSITION") {
    return "This event's status changed before your update was applied. Refresh the list and try again.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This event no longer exists. Refresh the list to see the latest events.";
  }

  if (code === "INVALID_ID") {
    return "This event reference is invalid. Refresh the page and try again.";
  }

  if (status === 400 || code === "VALIDATION_ERROR") {
    return "Enter a rejection reason between 5 and 500 characters, or leave it blank to use the default guideline message.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "This event may have been updated, but the response could not be verified. Refresh the page to confirm.";
  }

  return "We couldn't update this event right now. Please try again.";
};
