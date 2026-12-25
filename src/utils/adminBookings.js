export const ADMIN_BOOKINGS_PAGE_SIZE = 10;

export const ADMIN_BOOKING_STATUSES = [
  "pending",
  "paid",
  "completed",
  "cancelled",
];

export const ADMIN_BOOKINGS_SORTS = ["newest", "oldest", "amount_desc"];

export const ADMIN_BOOKING_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export const ADMIN_BOOKINGS_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount_desc", label: "Amount: high to low" },
];

const BOOKING_ID_PATTERN = /^[a-f\d]{24}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATUS_VALUES = new Set(ADMIN_BOOKING_STATUSES);
const CANCELLABLE_STATUSES = new Set(["pending", "paid"]);
const SORT_VALUES = new Set(ADMIN_BOOKINGS_SORTS);
const STATUS_LABELS = {
  pending: "Pending",
  paid: "Paid",
  completed: "Completed",
  cancelled: "Cancelled",
};
const MAX_SEARCH_LENGTH = 100;
const MAX_REASON_LENGTH = 300;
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

export const isValidAdminBookingId = (value) =>
  typeof value === "string" && BOOKING_ID_PATTERN.test(value.trim());

export const normalizeAdminBookingCancelReason = (value) => {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") return null;
  const reason = cleanText(value, MAX_REASON_LENGTH + 1);
  return reason.length > MAX_REASON_LENGTH ? null : reason;
};

export const normalizeAdminBooking = (raw) => {
  if (!isPlainObject(raw)) return null;

  const id = typeof raw._id === "string" ? raw._id.trim() : "";
  if (!isValidAdminBookingId(id)) return null;

  const attendeeEmail = cleanText(raw.attendeeEmail, 254);
  if (!attendeeEmail || !EMAIL_PATTERN.test(attendeeEmail)) return null;
  const attendeeName = cleanText(raw.attendeeName, 150) || attendeeEmail;

  const eventTitle = cleanText(raw.eventTitle, 200);
  if (!eventTitle) return null;

  const quantity = Number(raw.quantity);
  if (
    !Number.isFinite(quantity) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 1000
  ) {
    return null;
  }

  const amount = Number(raw.amount);
  if (!Number.isFinite(amount) || amount < 0) return null;

  const rawUnitPrice = Number(raw.unitPrice);
  const unitPrice =
    Number.isFinite(rawUnitPrice) && rawUnitPrice >= 0
      ? Math.round(rawUnitPrice * 100) / 100
      : Math.round((amount / quantity) * 100) / 100;

  const status =
    typeof raw.status === "string" ? raw.status.trim().toLowerCase() : "";
  if (!STATUS_VALUES.has(status)) return null;

  const createdAt = toIsoDate(raw.createdAt);
  if (!createdAt) return null;

  let paymentStatus;
  if (raw.paymentStatus === undefined || raw.paymentStatus === null) {
    paymentStatus =
      status === "pending"
        ? "unpaid"
        : status === "cancelled"
          ? "cancelled"
          : "paid";
  } else if (typeof raw.paymentStatus === "string") {
    const cleaned = raw.paymentStatus.trim().toLowerCase().slice(0, 40);
    paymentStatus =
      cleaned ||
      (status === "pending"
        ? "unpaid"
        : status === "cancelled"
          ? "cancelled"
          : "paid");
  } else {
    return null;
  }

  const currency =
    typeof raw.currency === "string" && /^[a-z]{3}$/i.test(raw.currency.trim())
      ? raw.currency.trim().toLowerCase()
      : "usd";

  return {
    _id: id,
    eventId: isValidAdminBookingId(raw.eventId) ? raw.eventId.trim() : "",
    eventTitle,
    eventDate: toIsoDate(raw.eventDate),
    eventLocation: cleanText(raw.eventLocation, 200),
    organizationEmail: cleanText(raw.organizationEmail, 254),
    organizationName: cleanText(raw.organizationName, 150),
    attendeeEmail,
    attendeeName,
    quantity,
    unitPrice,
    amount: Math.round(amount * 100) / 100,
    currency,
    status,
    paymentStatus,
    transactionId: cleanText(raw.transactionId, 255),
    createdAt,
    updatedAt: toIsoDate(raw.updatedAt),
    paidAt: toIsoDate(raw.paidAt),
    completedAt: toIsoDate(raw.completedAt),
    cancelledAt: toIsoDate(raw.cancelledAt),
    cancellationReason: cleanText(raw.cancellationReason, MAX_REASON_LENGTH),
    cancelledBy: cleanText(raw.cancelledBy, 254),
  };
};

export const normalizeAdminBookingsResponse = (result) => {
  if (!isPlainObject(result) || !Array.isArray(result.bookings)) return null;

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

  if (result.bookings.length > limit) return null;
  if (total === 0 && result.bookings.length > 0) return null;
  if (page > pages && result.bookings.length > 0) return null;

  const bookings = [];
  const seenIds = new Set();

  for (const raw of result.bookings) {
    const booking = normalizeAdminBooking(raw);
    if (!booking) return null;

    const normalizedId = booking._id.toLowerCase();
    if (seenIds.has(normalizedId)) return null;
    seenIds.add(normalizedId);
    bookings.push(booking);
  }

  return {
    bookings,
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

export const normalizeAdminCancelledBookingResponse = (
  result,
  expectedId
) => {
  if (!isPlainObject(result) || !isValidAdminBookingId(expectedId)) {
    return null;
  }

  const booking = normalizeAdminBooking(result.booking);
  if (
    !booking ||
    booking._id.toLowerCase() !== expectedId.trim().toLowerCase() ||
    booking.status !== "cancelled"
  ) {
    return null;
  }

  return booking;
};

export const normalizeAdminBookingsFilters = (filters = {}) => {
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
    limit: ADMIN_BOOKINGS_PAGE_SIZE,
  };
};

export const parseAdminBookingsSearchParams = (searchParams = {}) =>
  normalizeAdminBookingsFilters(searchParams);

export const hasActiveAdminBookingFilters = (filters = {}) => {
  const normalized = normalizeAdminBookingsFilters(filters);
  return Boolean(normalized.search || normalized.status !== "all");
};

export const adminBookingMatchesFilters = (booking, filters = {}) => {
  if (!booking) return false;
  const normalized = normalizeAdminBookingsFilters(filters);

  if (normalized.status !== "all" && booking.status !== normalized.status) {
    return false;
  }

  if (!normalized.search) return true;
  const query = normalized.search.toLowerCase();

  return [
    booking.attendeeName,
    booking.attendeeEmail,
    booking.eventTitle,
    booking.organizationEmail,
    booking.organizationName,
  ].some(
    (value) => typeof value === "string" && value.toLowerCase().includes(query)
  );
};

export const buildAdminBookingsApiPath = (filters = {}) => {
  const normalized = normalizeAdminBookingsFilters(filters);
  const params = new URLSearchParams();

  if (normalized.search) params.set("search", normalized.search);
  if (normalized.status !== "all") params.set("status", normalized.status);
  params.set("sort", normalized.sort);
  params.set("page", String(normalized.page));
  params.set("limit", String(normalized.limit));

  return `/api/admin/bookings?${params.toString()}`;
};

export const buildAdminBookingsHref = (filters = {}, overrides = {}) => {
  const merged = normalizeAdminBookingsFilters({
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
    ? `/dashboard/admin/bookings?${query}`
    : "/dashboard/admin/bookings";
};

export const formatAdminBookingStatus = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  return STATUS_LABELS[status] || "Pending";
};

export const formatAdminBookingDate = (value) => {
  if (!value) return "Not available";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return dateFormatter.format(date);
};

export const canAdminCancelBooking = (booking) =>
  Boolean(booking) && CANCELLABLE_STATUSES.has(booking.status);

export const getAdminBookingsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so bookings cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can review platform bookings.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading bookings. Please try again.";
  }

  if (status === 400 || code === "VALIDATION_ERROR") {
    return "We couldn't load bookings with those filters. Clear the filters and try again.";
  }

  return "We couldn't load bookings right now. Please try again.";
};

export const getAdminBookingCancelError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again to cancel bookings.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so bookings cannot be cancelled.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can cancel bookings.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This booking no longer exists. Refresh the list to see the latest bookings.";
  }

  if (status === 409 || code === "INVALID_BOOKING_TRANSITION") {
    return "Only pending or paid bookings can be cancelled. Refresh the list to see its latest status.";
  }

  if (code === "INVALID_ID") {
    return "This booking reference is invalid. Refresh the page and try again.";
  }

  if (status === 400 || code === "VALIDATION_ERROR") {
    return "Cancellation reasons must be 300 characters or fewer. Shorten the reason and try again.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "This booking may have been cancelled, but the response could not be verified. Refresh the page to confirm.";
  }

  return "We couldn't cancel this booking right now. Please try again.";
};
