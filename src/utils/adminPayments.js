export const ADMIN_PAYMENTS_PAGE_SIZE = 10;

export const ADMIN_PAYMENT_TYPES = ["ticket", "premium"];

export const ADMIN_PAYMENT_STATUSES = [
  "pending",
  "paid",
  "cancelled",
  "failed",
];

export const ADMIN_PAYMENTS_SORTS = ["newest", "amount_desc", "amount_asc"];

export const ADMIN_PAYMENT_TYPE_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "ticket", label: "Event Ticket" },
  { value: "premium", label: "Tixora Premium" },
];

export const ADMIN_PAYMENT_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

export const ADMIN_PAYMENTS_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "amount_desc", label: "Amount: high to low" },
  { value: "amount_asc", label: "Amount: low to high" },
];

const PAYMENT_ID_PATTERN = /^[a-f\d]{24}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TYPE_VALUES = new Set(ADMIN_PAYMENT_TYPES);
const STATUS_VALUES = new Set(ADMIN_PAYMENT_STATUSES);
const SORT_VALUES = new Set(ADMIN_PAYMENTS_SORTS);
const PAID_STATUSES = new Set(["paid", "succeeded", "completed"]);
const TYPE_LABELS = {
  ticket: "Event Ticket",
  premium: "Tixora Premium",
  other: "Payment",
};
const STATUS_LABELS = {
  paid: "Paid",
  succeeded: "Paid",
  completed: "Paid",
  pending: "Pending",
  unpaid: "Pending",
  failed: "Failed",
  cancelled: "Cancelled",
  refunded: "Refunded",
  unknown: "Unknown",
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

const isValidPaymentId = (value) =>
  typeof value === "string" && PAYMENT_ID_PATTERN.test(value.trim());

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

const derivePaymentType = (raw) => {
  if (isValidPaymentId(raw.bookingId)) return "ticket";
  if (typeof raw.stripeSubscriptionId === "string" && raw.stripeSubscriptionId.trim()) {
    return "premium";
  }
  return "other";
};

export const normalizeAdminPayment = (raw) => {
  if (!isPlainObject(raw)) return null;

  const id = typeof raw._id === "string" ? raw._id.trim() : "";
  if (!isValidPaymentId(id)) return null;

  const transactionId = cleanText(raw.transactionId, 255);
  if (!transactionId) return null;

  const userEmail = cleanText(raw.userEmail, 254);
  if (!userEmail || !EMAIL_PATTERN.test(userEmail)) return null;
  const userName = cleanText(raw.userName, 150) || userEmail;

  const amount = Number(raw.amount);
  if (!Number.isFinite(amount) || amount < 0) return null;

  const currency =
    typeof raw.currency === "string" && /^[a-z]{3}$/i.test(raw.currency.trim())
      ? raw.currency.trim().toLowerCase()
      : "usd";

  let paymentType;
  if (raw.paymentType === undefined || raw.paymentType === null) {
    paymentType = derivePaymentType(raw);
  } else if (typeof raw.paymentType === "string") {
    const cleaned = raw.paymentType.trim().toLowerCase().slice(0, 40);
    paymentType = cleaned || derivePaymentType(raw);
    if (!TYPE_VALUES.has(paymentType)) paymentType = "other";
  } else {
    return null;
  }

  let paymentStatus;
  if (raw.paymentStatus === undefined || raw.paymentStatus === null) {
    paymentStatus = raw.paidAt ? "paid" : "unknown";
  } else if (typeof raw.paymentStatus === "string") {
    const cleaned = raw.paymentStatus.trim().toLowerCase().slice(0, 40);
    paymentStatus = cleaned || (raw.paidAt ? "paid" : "unknown");
  } else {
    return null;
  }

  const createdAt = toIsoDate(raw.createdAt) || toIsoDate(raw.paidAt);
  if (!createdAt) return null;

  return {
    _id: id,
    transactionId,
    userEmail,
    userName,
    organizationEmail: cleanText(raw.organizationEmail, 254),
    amount: Math.round(amount * 100) / 100,
    currency,
    paymentType,
    paymentStatus,
    eventTitle: cleanText(raw.eventTitle, 200),
    eventId: isValidPaymentId(raw.eventId) ? raw.eventId.trim() : "",
    bookingId: isValidPaymentId(raw.bookingId) ? raw.bookingId.trim() : "",
    paidAt: toIsoDate(raw.paidAt),
    createdAt,
    updatedAt: toIsoDate(raw.updatedAt),
  };
};

export const normalizeAdminPaymentsResponse = (result) => {
  if (!isPlainObject(result) || !Array.isArray(result.payments)) return null;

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

  if (result.payments.length > limit) return null;
  if (total === 0 && result.payments.length > 0) return null;
  if (page > pages && result.payments.length > 0) return null;

  const payments = [];
  const seenIds = new Set();

  for (const raw of result.payments) {
    const payment = normalizeAdminPayment(raw);
    if (!payment) return null;

    const normalizedId = payment._id.toLowerCase();
    if (seenIds.has(normalizedId)) return null;
    seenIds.add(normalizedId);
    payments.push(payment);
  }

  return {
    payments,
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

export const normalizeAdminPaymentsFilters = (filters = {}) => {
  const source = isPlainObject(filters) ? filters : {};

  const rawType = asString(source.paymentType).trim().toLowerCase();
  const paymentType = TYPE_VALUES.has(rawType) ? rawType : "all";

  const rawStatus = asString(source.paymentStatus).trim().toLowerCase();
  const paymentStatus = STATUS_VALUES.has(rawStatus) ? rawStatus : "all";

  const rawSort = asString(source.sort).trim().toLowerCase();
  const sort = SORT_VALUES.has(rawSort) ? rawSort : "newest";

  return {
    search: normalizeSearch(source.search),
    paymentType,
    paymentStatus,
    sort,
    page: normalizePage(source.page),
    limit: ADMIN_PAYMENTS_PAGE_SIZE,
  };
};

export const parseAdminPaymentsSearchParams = (searchParams = {}) =>
  normalizeAdminPaymentsFilters(searchParams);

export const hasActiveAdminPaymentFilters = (filters = {}) => {
  const normalized = normalizeAdminPaymentsFilters(filters);
  return Boolean(
    normalized.search ||
      normalized.paymentType !== "all" ||
      normalized.paymentStatus !== "all"
  );
};

export const buildAdminPaymentsApiPath = (filters = {}) => {
  const normalized = normalizeAdminPaymentsFilters(filters);
  const params = new URLSearchParams();

  if (normalized.search) params.set("search", normalized.search);
  if (normalized.paymentType !== "all") {
    params.set("paymentType", normalized.paymentType);
  }
  if (normalized.paymentStatus !== "all") {
    params.set("paymentStatus", normalized.paymentStatus);
  }
  params.set("sort", normalized.sort);
  params.set("page", String(normalized.page));
  params.set("limit", String(normalized.limit));

  return `/api/admin/payments?${params.toString()}`;
};

export const buildAdminPaymentsHref = (filters = {}, overrides = {}) => {
  const merged = normalizeAdminPaymentsFilters({
    ...(isPlainObject(filters) ? filters : {}),
    ...(isPlainObject(overrides) ? overrides : {}),
  });
  const params = new URLSearchParams();

  if (merged.search) params.set("search", merged.search);
  if (merged.paymentType !== "all") {
    params.set("paymentType", merged.paymentType);
  }
  if (merged.paymentStatus !== "all") {
    params.set("paymentStatus", merged.paymentStatus);
  }
  if (merged.sort !== "newest") params.set("sort", merged.sort);
  if (merged.page > 1) params.set("page", String(merged.page));

  const query = params.toString();
  return query
    ? `/dashboard/admin/payments?${query}`
    : "/dashboard/admin/payments";
};

export const getAdminPaymentStatusGroup = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (PAID_STATUSES.has(status)) return "paid";
  if (status === "pending" || status === "unpaid") return "pending";
  if (status === "failed") return "failed";
  if (status === "cancelled") return "cancelled";
  if (status === "refunded") return "refunded";
  return "unknown";
};

export const formatAdminPaymentType = (value) => {
  const type = typeof value === "string" ? value.trim().toLowerCase() : "";
  return TYPE_LABELS[type] || "Payment";
};

export const formatAdminPaymentStatus = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (STATUS_LABELS[status]) return STATUS_LABELS[status];
  if (!status) return "Unknown";
  return status
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
};

export const getAdminPaymentTitle = (payment) => {
  const title = cleanText(payment?.eventTitle, 200);
  if (payment?.paymentType === "premium") return "Tixora Premium";
  if (title) return title;
  if (payment?.paymentType === "ticket") return "Ticket purchase";
  return "Platform payment";
};

export const getAdminPaymentDate = (payment) =>
  payment?.paidAt || payment?.createdAt || null;

export const formatAdminPaymentDate = (value) => {
  if (!value) return "Not available";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return dateFormatter.format(date);
};

export const getAdminPaymentsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so payment records cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can review platform payments.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading payments. Please try again.";
  }

  if (status === 400 || code === "VALIDATION_ERROR") {
    return "We couldn't load payments with those filters. Clear the filters and try again.";
  }

  return "We couldn't load payments right now. Please try again.";
};
