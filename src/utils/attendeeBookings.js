const BOOKING_ID_PATTERN = /^[a-f\d]{24}$/i;
const BOOKING_STATUSES = new Set([
  "pending",
  "paid",
  "completed",
  "cancelled",
]);
const ACTIVE_STATUSES = new Set(["paid", "completed"]);
const CANCELLABLE_STATUSES = new Set(["pending", "paid"]);
const BOOKING_STATUS_LABELS = {
  pending: "Pending",
  paid: "Paid",
  completed: "Completed",
  cancelled: "Cancelled",
};
const MAX_REASON_LENGTH = 300;

const roundMoney = (value) => Math.round(value * 100) / 100;

const toIsoDate = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const isPlainObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const cleanText = (value, maxLength = 255) => {
  if (typeof value !== "string") return "";
  const compact = value.replace(/\s+/g, " ").trim();
  if (!compact) return "";
  return compact.length > maxLength
    ? compact.slice(0, maxLength).trim()
    : compact;
};

export const isValidAttendeeBookingId = (value) =>
  typeof value === "string" && BOOKING_ID_PATTERN.test(value.trim());

export const normalizeCancellationReason = (value) => {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length > MAX_REASON_LENGTH) return null;
  return trimmed;
};

export const normalizeAttendeeBooking = (raw) => {
  if (!isPlainObject(raw)) return null;

  const id = typeof raw._id === "string" ? raw._id.trim() : "";
  if (!isValidAttendeeBookingId(id)) return null;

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

  const status =
    typeof raw.status === "string" ? raw.status.trim().toLowerCase() : "";
  if (!BOOKING_STATUSES.has(status)) return null;

  const createdAt = toIsoDate(raw.createdAt);
  if (!createdAt) return null;

  const rawUnitPrice = Number(raw.unitPrice);
  const unitPrice =
    Number.isFinite(rawUnitPrice) && rawUnitPrice >= 0
      ? roundMoney(rawUnitPrice)
      : roundMoney(amount / quantity);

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
      (status === "pending" ? "unpaid" : status === "cancelled" ? "cancelled" : "paid");
  } else {
    return null;
  }

  const cancellationReason =
    typeof raw.cancellationReason === "string" && raw.cancellationReason.trim()
      ? cleanText(raw.cancellationReason, MAX_REASON_LENGTH)
      : null;

  return {
    _id: id,
    eventId: isValidAttendeeBookingId(raw.eventId) ? raw.eventId.trim() : "",
    eventTitle,
    eventDate: toIsoDate(raw.eventDate),
    eventLocation: cleanText(raw.eventLocation, 200),
    organizationName: cleanText(raw.organizationName, 150),
    transactionId: cleanText(raw.transactionId, 255),
    quantity,
    unitPrice,
    amount: roundMoney(amount),
    status,
    paymentStatus,
    createdAt,
    paidAt: toIsoDate(raw.paidAt),
    completedAt: toIsoDate(raw.completedAt),
    cancelledAt: toIsoDate(raw.cancelledAt),
    cancellationReason,
  };
};

export const normalizeAttendeeBookingsResponse = (result) => {
  if (!isPlainObject(result) || !Array.isArray(result.bookings)) return null;

  const bookings = [];
  const seenIds = new Set();

  for (const raw of result.bookings) {
    const booking = normalizeAttendeeBooking(raw);
    if (!booking || seenIds.has(booking._id)) return null;
    seenIds.add(booking._id);
    bookings.push(booking);
  }

  bookings.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  return bookings;
};

export const normalizeCancelledAttendeeBooking = (result, expectedId) => {
  if (!isValidAttendeeBookingId(expectedId)) return null;

  const booking = normalizeAttendeeBooking(result?.booking);
  if (
    !booking ||
    booking._id.toLowerCase() !== expectedId.trim().toLowerCase() ||
    booking.status !== "cancelled"
  ) {
    return null;
  }

  return booking;
};

export const getAttendeeBookingEventHref = (booking) => {
  const eventId = typeof booking?.eventId === "string" ? booking.eventId.trim() : "";
  return isValidAttendeeBookingId(eventId)
    ? `/events/${encodeURIComponent(eventId)}`
    : "";
};

export const getAttendeeBookingSummary = (bookings = []) => {
  const summary = {
    total: 0,
    pending: 0,
    paid: 0,
    completed: 0,
    cancelled: 0,
    ticketsBooked: 0,
  };

  for (const booking of Array.isArray(bookings) ? bookings : []) {
    summary.total += 1;
    if (
      typeof booking?.status === "string" &&
      Object.prototype.hasOwnProperty.call(BOOKING_STATUS_LABELS, booking.status)
    ) {
      summary[booking.status] += 1;
    }
    const quantity = Number(booking?.quantity);
    if (
      ACTIVE_STATUSES.has(booking?.status) &&
      Number.isFinite(quantity) &&
      quantity > 0
    ) {
      summary.ticketsBooked += Math.trunc(quantity);
    }
  }

  return summary;
};

export const filterAttendeeBookings = (
  bookings = [],
  { query = "", status = "all" } = {}
) => {
  const list = Array.isArray(bookings) ? bookings : [];
  const normalizedQuery =
    typeof query === "string" ? query.trim().toLowerCase() : "";
  const normalizedStatus =
    typeof status === "string" ? status.trim().toLowerCase() : "all";
  const activeStatus = BOOKING_STATUSES.has(normalizedStatus)
    ? normalizedStatus
    : "all";

  return list.filter((booking) => {
    if (activeStatus !== "all" && booking?.status !== activeStatus) {
      return false;
    }
    if (!normalizedQuery) return true;

    return [
      booking?.eventTitle,
      booking?.eventLocation,
      booking?.organizationName,
      booking?.transactionId,
    ].some(
      (value) =>
        typeof value === "string" && value.toLowerCase().includes(normalizedQuery)
    );
  });
};

export const getUpcomingAttendeeBookings = (
  bookings = [],
  nowIso = "",
  limit = 3
) => {
  const nowTime = new Date(nowIso).getTime();
  if (!Number.isFinite(nowTime)) return [];

  const maxItems =
    Number.isInteger(limit) && limit > 0 ? Math.min(limit, 24) : 3;

  return (Array.isArray(bookings) ? bookings : [])
    .filter((booking) => {
      if (!ACTIVE_STATUSES.has(booking?.status)) return false;
      const eventTime = new Date(booking?.eventDate).getTime();
      return Number.isFinite(eventTime) && eventTime >= nowTime;
    })
    .sort((left, right) => left.eventDate.localeCompare(right.eventDate))
    .slice(0, maxItems);
};

export const isAttendeeBookingCancellable = (status) => {
  const normalized = typeof status === "string" ? status.trim().toLowerCase() : "";
  return CANCELLABLE_STATUSES.has(normalized);
};

export const formatAttendeeBookingStatus = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  return BOOKING_STATUS_LABELS[status] || "Pending";
};

export const getAttendeeBookingsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so your tickets cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only attendee accounts can view their tickets.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading your tickets. Please try again.";
  }

  return "We couldn't load your tickets right now. Please try again.";
};

export const getAttendeeBookingCancelError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 400 || code === "INVALID_ID") {
    return "This booking reference is invalid. Refresh the page and try again.";
  }

  if (code === "VALIDATION_ERROR") {
    return "Your cancellation reason is too long. Keep it under 300 characters and try again.";
  }

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again and retry cancelling this booking.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so bookings cannot be cancelled.";
  }

  if (code === "FORBIDDEN_ROLE") {
    return "Only attendee accounts can cancel bookings.";
  }

  if (status === 403 || code === "FORBIDDEN") {
    return "You can only cancel your own bookings.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This booking no longer exists and was removed from your list.";
  }

  if (status === 409 || code === "INVALID_BOOKING_TRANSITION") {
    return "This booking can no longer be cancelled because its status changed. Refresh the page to see the latest status.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (code === "INVALID_RESPONSE") {
    return "This booking may have been cancelled, but the response could not be verified. Refresh the page to confirm.";
  }

  return "Unable to cancel this booking right now. Please try again.";
};
