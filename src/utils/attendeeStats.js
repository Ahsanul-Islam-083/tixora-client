const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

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

export const normalizeAttendeeStatsResponse = (result) => {
  const stats = result?.stats;
  if (!isPlainObject(stats)) return null;

  const counts = {};
  for (const field of [
    "totalBookings",
    "paidBookings",
    "pendingBookings",
    "cancelledBookings",
    "completedBookings",
    "upcomingBookings",
    "ticketsBooked",
  ]) {
    const value = toCount(stats[field]);
    if (value === null) return null;
    counts[field] = value;
  }

  const totalSpent = toMoney(stats.totalSpent);
  if (totalSpent === null) return null;

  return { ...counts, totalSpent };
};

export const getAttendeeStatsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so your dashboard stats cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only attendee accounts can view this dashboard.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading your dashboard stats. Please try again.";
  }

  return "We couldn't load your dashboard stats right now. Please try again.";
};

export const formatAttendeeCurrency = (value) => {
  const amount = Number(value);
  return currencyFormatter.format(
    Number.isFinite(amount) && amount >= 0 ? amount : 0
  );
};

export const formatAttendeeCount = (value) => {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0
    ? Math.trunc(count).toLocaleString("en-US")
    : "0";
};
