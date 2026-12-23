const BOOKING_ID_PATTERN = /^[a-f\d]{24}$/i;
const BOOKING_STATUSES = new Set(["pending", "paid", "completed", "cancelled"]);
const BOOKING_STATUS_LABELS = {
  pending: "Pending",
  paid: "Paid",
  completed: "Completed",
  cancelled: "Cancelled",
};

const roundMoney = (value) => Math.round(value * 100) / 100;

const toIsoDate = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

export const isValidBookingId = (value) =>
  typeof value === "string" && BOOKING_ID_PATTERN.test(value.trim());

export const normalizeOrganizerBooking = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const id = typeof raw._id === "string" ? raw._id.trim() : "";
  if (!isValidBookingId(id)) return null;

  const attendeeEmail =
    typeof raw.attendeeEmail === "string" ? raw.attendeeEmail.trim() : "";
  const eventTitle =
    typeof raw.eventTitle === "string" ? raw.eventTitle.trim() : "";
  if (!attendeeEmail || !eventTitle) return null;

  const attendeeName =
    typeof raw.attendeeName === "string" && raw.attendeeName.trim()
      ? raw.attendeeName.trim()
      : attendeeEmail;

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
      ? roundMoney(rawUnitPrice)
      : roundMoney(amount / quantity);

  const status =
    typeof raw.status === "string" ? raw.status.trim().toLowerCase() : "";
  if (!BOOKING_STATUSES.has(status)) return null;

  const createdAt = toIsoDate(raw.createdAt);
  if (!createdAt) return null;

  const paymentStatus =
    typeof raw.paymentStatus === "string" && raw.paymentStatus.trim()
      ? raw.paymentStatus.trim().toLowerCase()
      : status === "pending"
        ? "unpaid"
        : status;

  return {
    _id: id,
    eventId: isValidBookingId(raw.eventId) ? raw.eventId.trim() : "",
    eventTitle,
    eventDate: toIsoDate(raw.eventDate),
    eventLocation:
      typeof raw.eventLocation === "string" ? raw.eventLocation.trim() : "",
    attendeeEmail,
    attendeeName,
    quantity,
    unitPrice,
    amount: roundMoney(amount),
    status,
    paymentStatus,
    createdAt,
    paidAt: toIsoDate(raw.paidAt),
    completedAt: toIsoDate(raw.completedAt),
    cancelledAt: toIsoDate(raw.cancelledAt),
  };
};

export const normalizeOrganizerBookingsResponse = (result) => {
  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result) ||
    !Array.isArray(result.bookings)
  ) {
    return null;
  }

  const bookings = [];
  const seenIds = new Set();

  for (const raw of result.bookings) {
    const booking = normalizeOrganizerBooking(raw);
    if (!booking || seenIds.has(booking._id)) return null;
    seenIds.add(booking._id);
    bookings.push(booking);
  }

  bookings.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  return bookings;
};

export const normalizeUpdatedBooking = (result, expectedId) => {
  if (!isValidBookingId(expectedId)) return null;

  const booking = normalizeOrganizerBooking(result?.booking);
  if (
    !booking ||
    booking._id.toLowerCase() !== expectedId.trim().toLowerCase() ||
    booking.status !== "completed"
  ) {
    return null;
  }

  return booking;
};

export const getBookingSummary = (bookings = []) => {
  const summary = {
    total: 0,
    pending: 0,
    paid: 0,
    completed: 0,
    cancelled: 0,
    totalTickets: 0,
  };

  for (const booking of Array.isArray(bookings) ? bookings : []) {
    summary.total += 1;
    if (Object.prototype.hasOwnProperty.call(BOOKING_STATUS_LABELS, booking?.status)) {
      summary[booking.status] += 1;
    }
    const quantity = Number(booking?.quantity);
    if (Number.isFinite(quantity) && quantity > 0) {
      summary.totalTickets += Math.trunc(quantity);
    }
  }

  return summary;
};

export const filterOrganizerBookings = (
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
    if (activeStatus !== "all" && booking.status !== activeStatus) {
      return false;
    }
    if (!normalizedQuery) return true;

    return [booking.attendeeName, booking.attendeeEmail, booking.eventTitle].some(
      (value) =>
        typeof value === "string" && value.toLowerCase().includes(normalizedQuery)
    );
  });
};

export const formatBookingStatus = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  return BOOKING_STATUS_LABELS[status] || "Pending";
};

export const getOrganizerBookingsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so your attendees cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only organizer accounts can view attendees.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading attendees. Please try again.";
  }

  return "We couldn't load your attendees right now. Please try again.";
};

export const getBookingCompleteError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 400 || code === "INVALID_ID") {
    return "This booking reference is invalid. Refresh the page and try again.";
  }

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again and retry completing this booking.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so bookings cannot be updated.";
  }

  if (code === "FORBIDDEN_ROLE") {
    return "Only organizer accounts can complete bookings.";
  }

  if (status === 403 || code === "FORBIDDEN") {
    return "You can only complete bookings for your own events.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This booking no longer exists. Refresh the page to update your list.";
  }

  if (status === 409 || code === "INVALID_BOOKING_TRANSITION") {
    return "Only paid bookings can be marked as completed. Refresh the page if this booking has changed.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (code === "INVALID_RESPONSE") {
    return "This booking may have been completed, but the response could not be verified. Refresh the page to confirm.";
  }

  return "Unable to complete this booking right now. Please try again.";
};
