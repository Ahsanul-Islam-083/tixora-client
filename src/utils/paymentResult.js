const SESSION_ID_MIN_LENGTH = 5;
const SESSION_ID_MAX_LENGTH = 255;
const MAX_DISPLAY_MESSAGE_LENGTH = 400;

const cleanText = (value, maxLength = MAX_DISPLAY_MESSAGE_LENGTH) => {
  if (typeof value !== "string") return "";
  const compact = value.replace(/\s+/g, " ").trim();
  if (!compact) return "";
  return compact.length > maxLength
    ? `${compact.slice(0, maxLength - 3).trimEnd()}...`
    : compact;
};

const safeMessage = (error, fallback) => {
  const candidates = [error?.data?.message, error?.message];
  for (const candidate of candidates) {
    const message = cleanText(candidate);
    if (message) return message;
  }
  return fallback;
};

const getErrorStatus = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  return Number.isInteger(status) ? status : 0;
};

const getErrorCode = (error) =>
  typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

export const normalizeCheckoutSessionId = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (
    trimmed.length < SESSION_ID_MIN_LENGTH ||
    trimmed.length > SESSION_ID_MAX_LENGTH ||
    /[\u0000-\u001f\u007f\s]/.test(trimmed)
  ) {
    return null;
  }
  return trimmed;
};

export const buildPaymentPagePath = (pathname, sessionId) => {
  const safePath =
    typeof pathname === "string" &&
    pathname.startsWith("/") &&
    !pathname.startsWith("//")
      ? pathname.split(/[?#]/, 1)[0]
      : "/";
  const normalized = normalizeCheckoutSessionId(sessionId);
  return normalized
    ? `${safePath}?session_id=${encodeURIComponent(normalized)}`
    : safePath;
};

export const getMissingSessionView = ({ flow = "booking" } = {}) => ({
  kind: "invalid-session",
  tone: "warning",
  eyebrow: "Checkout Reference Missing",
  title: "Checkout Session Missing",
  description:
    flow === "premium"
      ? "This payment link is missing a checkout session reference. Return to your dashboard to manage your organizer plan."
      : "This payment link is missing a checkout session reference. Return to events to start a new booking.",
  retryable: false,
  code: "MISSING_SESSION_ID",
  status: 400,
});

export const getPaymentErrorView = (error, { flow = "booking" } = {}) => {
  const status = getErrorStatus(error);
  const code = getErrorCode(error);
  const isPremium = flow === "premium";
  const dashboardLabel = isPremium ? "organizer dashboard" : "dashboard";
  const genericDescription = isPremium
    ? "We couldn't confirm this premium upgrade. Please return to your organizer dashboard and try again."
    : "We couldn't confirm this booking. Please return to events and try again.";

  if (status === 401 || code === "UNAUTHORIZED") {
    return {
      kind: "unauthenticated",
      tone: "warning",
      eyebrow: "Sign In Required",
      title: "Sign in to confirm your payment",
      description: isPremium
        ? "Your session has expired or you are signed out. Sign in with the organizer account used at checkout so we can verify your premium upgrade."
        : "Your session has expired or you are signed out. Sign in with the account you used at checkout so we can verify your payment and reserve your seats.",
      retryable: false,
      code: code || "UNAUTHORIZED",
      status: 401,
    };
  }

  if (code === "ACCOUNT_BLOCKED") {
    return {
      kind: "blocked",
      tone: "error",
      eyebrow: "Account Restricted",
      title: "Account access is blocked",
      description:
        "Your account has been blocked, so this payment cannot be confirmed. Please contact Tixora support if you believe this is a mistake.",
      retryable: false,
      code: code || "ACCOUNT_BLOCKED",
      status: 403,
    };
  }

  if (code === "FORBIDDEN_ROLE" || status === 403) {
    return {
      kind: "forbidden-role",
      tone: "warning",
      eyebrow: "Account Not Eligible",
      title: isPremium
        ? "Organizer account required"
        : "Attendee account required",
      description: isPremium
        ? "This premium upgrade can only be confirmed by the organizer account that started checkout."
        : "This ticket payment can only be confirmed by the attendee account that started checkout.",
      retryable: false,
      code: code || "FORBIDDEN_ROLE",
      status: 403,
    };
  }

  if (
    status === 404 ||
    status === 400 ||
    code === "CHECKOUT_SESSION_NOT_FOUND"
  ) {
    return {
      kind: "invalid-session",
      tone: "warning",
      eyebrow: "Checkout Unavailable",
      title: "Checkout session not found",
      description:
        "We couldn't verify this checkout session. The link may be invalid, expired, or no longer available. If you were charged, keep your receipt and contact Tixora support.",
      retryable: false,
      code: code || "CHECKOUT_SESSION_NOT_FOUND",
      status: status || 404,
    };
  }

  if (
    status === 409 ||
    [
      "PAYMENT_MISMATCH",
      "PAYMENT_NOT_COMPLETED",
      "EVENT_ENDED",
      "INSUFFICIENT_CAPACITY",
      "EVENT_NOT_AVAILABLE",
      "INVALID_BOOKING_TRANSITION",
    ].includes(code)
  ) {
    const fallback =
      code === "PAYMENT_NOT_COMPLETED"
        ? "This payment has not been completed yet. Please wait a moment and check again."
        : genericDescription;
    return {
      kind: "payment-issue",
      tone: "warning",
      eyebrow: "Payment Needs Attention",
      title:
        code === "PAYMENT_NOT_COMPLETED"
          ? "Payment not completed yet"
          : "We couldn't confirm this payment",
      description: safeMessage(error, fallback),
      retryable: code === "PAYMENT_NOT_COMPLETED",
      code: code || "PAYMENT_ISSUE",
      status: status || 409,
    };
  }

  if (
    [502, 503, 504].includes(status) ||
    [
      "API_UNREACHABLE",
      "PAYMENT_PROVIDER_ERROR",
      "PAYMENTS_NOT_CONFIGURED",
      "EVENT_SERVICE_UNAVAILABLE",
    ].includes(code)
  ) {
    return {
      kind: "unavailable",
      tone: "error",
      eyebrow: "Service Unavailable",
      title: "We couldn't verify this payment right now",
      description:
        "The payment verification service is temporarily unavailable. Please try again in a moment. If you were charged, avoid starting another checkout until this page confirms your payment.",
      retryable: true,
      code: code || "PAYMENT_SERVICE_UNAVAILABLE",
      status: status || 503,
    };
  }

  return {
    kind: "error",
    tone: "error",
    eyebrow: "Confirmation Error",
    title: isPremium
      ? "Unable to confirm premium upgrade"
      : "Unable to confirm payment",
    description: isPremium
      ? `Something went wrong while confirming this checkout. Please try again or return to your ${dashboardLabel} if the issue continues.`
      : `Something went wrong while confirming this checkout. Please try again or contact Tixora support with your receipt if the issue continues.`,
    retryable: true,
    code: code || "CHECKOUT_CONFIRMATION_ERROR",
    status: status || 500,
  };
};

export const getPaymentRecoveryActions = ({
  view,
  flow = "booking",
  dashboardHref = "/",
  retryHref = "",
  signInHref = "",
} = {}) => {
  if (!view || typeof view !== "object") return [];

  const actions = [];
  const addAction = (label, href, variant) => {
    if (
      typeof href !== "string" ||
      !href.startsWith("/") ||
      href.startsWith("//") ||
      actions.some((action) => action.href === href)
    ) {
      return;
    }
    actions.push({ label, href, variant });
  };
  const isPremium = flow === "premium";

  if (view.kind === "unauthenticated") {
    addAction("Sign in to continue", signInHref, "primary");
  } else if (view.kind === "blocked") {
    addAction("View account status", "/unauthorized?reason=blocked", "primary");
  } else if (view.kind === "forbidden-role") {
    addAction("Go to your dashboard", dashboardHref, "primary");
  } else if (
    (view.kind === "payment-issue" || view.kind === "unavailable" || view.kind === "error") &&
    view.retryable
  ) {
    addAction(
      view.kind === "payment-issue"
        ? "Check payment status again"
        : "Try again",
      retryHref,
      "primary"
    );
  } else if (isPremium) {
    addAction("Go to Dashboard", dashboardHref, "primary");
  } else {
    addAction("Browse Events", "/events", "primary");
  }

  if (isPremium) {
    if (actions[0]?.href !== dashboardHref) {
      addAction("Go to Dashboard", dashboardHref, "secondary");
    } else {
      addAction("Browse Events", "/events", "secondary");
    }
  } else if (actions[0]?.href !== "/events") {
    addAction("Browse Events", "/events", "secondary");
  } else {
    addAction("Back to Home", "/", "secondary");
  }

  return actions.slice(0, 2);
};

export const normalizeBookingConfirmation = (result) => {
  const booking =
    result && typeof result === "object" ? result.booking : null;
  if (!booking || typeof booking !== "object" || Array.isArray(booking)) {
    return null;
  }

  const quantity = Number(booking.quantity);
  const amount = Number(booking.amount);
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    return null;
  }

  return {
    alreadyProcessed: result.alreadyProcessed === true,
    eventTitle: cleanText(booking.eventTitle, 200) || "Tixora Event",
    eventDate: booking.eventDate || null,
    eventLocation:
      cleanText(booking.eventLocation, 200) || "Location announced soon",
    organizationName: cleanText(booking.organizationName, 150),
    attendeeEmail: cleanText(booking.attendeeEmail, 254),
    quantity,
    amount,
    transactionId: cleanText(booking.transactionId, 255),
  };
};

export const normalizePremiumConfirmation = (result) => {
  if (
    !result ||
    typeof result !== "object" ||
    result.isPremium !== true
  ) {
    return null;
  }

  const payment =
    result.payment && typeof result.payment === "object" ? result.payment : {};
  const amount = Number(payment.amount);
  return {
    alreadyProcessed: result.alreadyProcessed === true,
    amount: Number.isFinite(amount) && amount >= 0 ? amount : null,
    transactionId:
      cleanText(payment.transactionId, 255) ||
      cleanText(payment.stripeSubscriptionId, 255) ||
      cleanText(payment.stripeSessionId, 255),
  };
};
