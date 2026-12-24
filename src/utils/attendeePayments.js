const PAYMENT_ID_PATTERN = /^[a-f\d]{24}$/i;
const PAID_STATUSES = new Set(["paid", "succeeded", "completed"]);
const TYPE_LABELS = {
  ticket: "Event Ticket",
  premium: "Tixora Premium",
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

const isValidPaymentId = (value) =>
  typeof value === "string" && PAYMENT_ID_PATTERN.test(value.trim());

export const normalizeAttendeePayment = (raw) => {
  if (!isPlainObject(raw)) return null;

  const id = typeof raw._id === "string" ? raw._id.trim() : "";
  if (!isValidPaymentId(id)) return null;

  const transactionId = cleanText(raw.transactionId, 255);
  if (!transactionId) return null;

  const amount = Number(raw.amount);
  if (!Number.isFinite(amount) || amount < 0) return null;

  const createdAt = toIsoDate(raw.createdAt) || toIsoDate(raw.paidAt);
  if (!createdAt) return null;

  let paymentStatus;
  if (raw.paymentStatus === undefined || raw.paymentStatus === null) {
    paymentStatus = raw.paidAt ? "paid" : "unknown";
  } else if (typeof raw.paymentStatus === "string") {
    const cleaned = raw.paymentStatus.trim().toLowerCase().slice(0, 40);
    paymentStatus = cleaned || (raw.paidAt ? "paid" : "unknown");
  } else {
    return null;
  }

  let paymentType;
  if (raw.paymentType === undefined || raw.paymentType === null) {
    paymentType = raw.bookingId
      ? "ticket"
      : raw.stripeSubscriptionId
        ? "premium"
        : "other";
  } else if (typeof raw.paymentType === "string") {
    const cleaned = raw.paymentType.trim().toLowerCase().slice(0, 40);
    paymentType =
      cleaned ||
      (raw.bookingId ? "ticket" : raw.stripeSubscriptionId ? "premium" : "other");
  } else {
    return null;
  }

  const currency =
    typeof raw.currency === "string" && /^[a-z]{3}$/i.test(raw.currency.trim())
      ? raw.currency.trim().toLowerCase()
      : "usd";

  return {
    _id: id,
    transactionId,
    amount: roundMoney(amount),
    currency,
    paymentType,
    paymentStatus,
    eventTitle: cleanText(raw.eventTitle, 200),
    eventId: isValidPaymentId(raw.eventId) ? raw.eventId.trim() : "",
    bookingId: isValidPaymentId(raw.bookingId) ? raw.bookingId.trim() : "",
    paidAt: toIsoDate(raw.paidAt),
    createdAt,
  };
};

export const normalizeAttendeePaymentsResponse = (result) => {
  if (!isPlainObject(result) || !Array.isArray(result.payments)) return null;

  const payments = [];
  const seenIds = new Set();

  for (const raw of result.payments) {
    const payment = normalizeAttendeePayment(raw);
    if (!payment || seenIds.has(payment._id)) return null;
    seenIds.add(payment._id);
    payments.push(payment);
  }

  payments.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  return payments;
};

export const getAttendeePaymentStatusGroup = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (PAID_STATUSES.has(status)) return "paid";
  if (status === "pending" || status === "unpaid") return "pending";
  if (status === "failed") return "failed";
  if (status === "cancelled") return "cancelled";
  if (status === "refunded") return "refunded";
  return "unknown";
};

export const formatAttendeePaymentType = (value) => {
  const type = typeof value === "string" ? value.trim().toLowerCase() : "";
  return TYPE_LABELS[type] || "Payment";
};

export const formatAttendeePaymentStatus = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (STATUS_LABELS[status]) return STATUS_LABELS[status];
  if (!status) return "Unknown";
  return status
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
};

export const getAttendeePaymentTitle = (payment) => {
  const title = cleanText(payment?.eventTitle, 200);
  if (title) return title;

  const type = typeof payment?.paymentType === "string" ? payment.paymentType : "";
  if (type === "premium") return "Tixora Premium";
  if (type === "ticket") return "Ticket purchase";
  return "Payment";
};

export const getAttendeePaymentDate = (payment) =>
  payment?.paidAt || payment?.createdAt || null;

export const getAttendeePaymentSummary = (payments = []) => {
  const summary = {
    total: 0,
    paid: 0,
    pending: 0,
    failed: 0,
    cancelled: 0,
    refunded: 0,
    ticket: 0,
    premium: 0,
    totalPaid: 0,
  };

  for (const payment of Array.isArray(payments) ? payments : []) {
    summary.total += 1;
    const group = getAttendeePaymentStatusGroup(payment?.paymentStatus);
    if (Object.prototype.hasOwnProperty.call(summary, group) && group !== "total") {
      summary[group] += 1;
    }
    if (payment?.paymentType === "ticket") summary.ticket += 1;
    if (payment?.paymentType === "premium") summary.premium += 1;
    const amount = Number(payment?.amount);
    if (group === "paid" && Number.isFinite(amount) && amount >= 0) {
      summary.totalPaid += amount;
    }
  }

  summary.totalPaid = roundMoney(summary.totalPaid);
  return summary;
};

export const filterAttendeePayments = (
  payments = [],
  { query = "", type = "all" } = {}
) => {
  const list = Array.isArray(payments) ? payments : [];
  const normalizedQuery =
    typeof query === "string" ? query.trim().toLowerCase() : "";
  const normalizedType =
    typeof type === "string" ? type.trim().toLowerCase() : "all";
  const activeType = ["ticket", "premium"].includes(normalizedType)
    ? normalizedType
    : "all";

  return list.filter((payment) => {
    if (activeType !== "all" && payment?.paymentType !== activeType) {
      return false;
    }
    if (!normalizedQuery) return true;

    return [
      payment?.transactionId,
      payment?.eventTitle,
      getAttendeePaymentTitle(payment),
      formatAttendeePaymentType(payment?.paymentType),
      formatAttendeePaymentStatus(payment?.paymentStatus),
    ].some(
      (value) =>
        typeof value === "string" && value.toLowerCase().includes(normalizedQuery)
    );
  });
};

export const getAttendeePaymentsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so your payment history cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only attendee accounts can view this payment history.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading your payment history. Please try again.";
  }

  return "We couldn't load your payment history right now. Please try again.";
};
