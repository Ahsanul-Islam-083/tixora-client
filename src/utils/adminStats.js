const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const COUNT_FIELDS = [
  "totalUsers",
  "attendees",
  "organizers",
  "admins",
  "blockedUsers",
  "premiumOrganizers",
  "totalOrganizations",
  "totalEvents",
  "pendingEvents",
  "approvedEvents",
  "rejectedEvents",
  "upcomingEvents",
  "totalBookings",
  "pendingBookings",
  "paidBookings",
  "completedBookings",
  "cancelledBookings",
  "ticketsSold",
  "totalPayments",
  "pendingPayments",
  "premiumPayments",
];

const MONEY_FIELDS = ["totalRevenue", "premiumRevenue"];

const isPlainObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const toCount = (value) => {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (!Number.isInteger(value) || value < 0) return null;
  return value;
};

const toMoney = (value) => {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(value * 100) / 100;
};

export const normalizeAdminStatsResponse = (result) => {
  const stats = result?.stats;
  if (!isPlainObject(stats)) return null;

  const normalized = {};

  for (const field of COUNT_FIELDS) {
    const value = toCount(stats[field]);
    if (value === null) return null;
    normalized[field] = value;
  }

  for (const field of MONEY_FIELDS) {
    const value = toMoney(stats[field]);
    if (value === null) return null;
    normalized[field] = value;
  }

  return normalized;
};

export const getAdminStatsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so platform statistics cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only admin accounts can view the platform overview.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading platform statistics. Please try again.";
  }

  return "We couldn't load platform statistics right now. Please try again.";
};

export const formatAdminCurrency = (value) => {
  const amount = Number(value);
  return currencyFormatter.format(
    Number.isFinite(amount) && amount >= 0 ? amount : 0
  );
};

export const formatAdminCount = (value) => {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0
    ? Math.trunc(count).toLocaleString("en-US")
    : "0";
};
