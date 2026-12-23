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

export const normalizeOrganizerStatsResponse = (result) => {
  const stats = result?.stats;
  if (!isPlainObject(stats)) return null;

  const counts = {};
  for (const field of [
    "totalEvents",
    "approvedEvents",
    "pendingEvents",
    "rejectedEvents",
    "upcomingEvents",
    "ticketsSold",
    "paidBookings",
    "pendingBookings",
    "uniqueAttendees",
  ]) {
    const value = toCount(stats[field]);
    if (value === null) return null;
    counts[field] = value;
  }

  const totalRevenue = toMoney(stats.totalRevenue);
  if (totalRevenue === null) return null;
  if (typeof stats.isPremium !== "boolean") return null;

  let freeEventLimit = null;
  let freeEventsRemaining = null;

  if (!stats.isPremium) {
    freeEventLimit = toCount(stats.freeEventLimit);
    freeEventsRemaining = toCount(stats.freeEventsRemaining);
    if (
      freeEventLimit === null ||
      freeEventLimit < 1 ||
      freeEventsRemaining === null ||
      freeEventsRemaining > freeEventLimit
    ) {
      return null;
    }
  } else if (
    stats.freeEventLimit !== null ||
    stats.freeEventsRemaining !== null
  ) {
    return null;
  }

  return {
    ...counts,
    totalRevenue,
    isPremium: stats.isPremium,
    freeEventLimit,
    freeEventsRemaining,
  };
};

export const getOrganizerStatsLoadError = (error) => {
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
    return "Only organizer accounts can view this dashboard.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading your dashboard stats. Please try again.";
  }

  return "We couldn't load your dashboard stats right now. Please try again.";
};

export const formatOrganizerRevenue = (value) => {
  const amount = Number(value);
  return currencyFormatter.format(
    Number.isFinite(amount) && amount >= 0 ? amount : 0
  );
};
