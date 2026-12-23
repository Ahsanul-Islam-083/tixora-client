const EVENT_ID_PATTERN = /^[a-f\d]{24}$/i;
const EVENT_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const EVENT_CATEGORIES = Object.freeze([
  "Music",
  "Tech",
  "Sports",
  "Arts",
  "Business",
  "Food",
  "Other",
]);

export const EVENT_LOCATIONS = Object.freeze([
  "New York",
  "San Francisco",
  "London",
  "Dhaka",
  "Tokyo",
  "Berlin",
  "Online",
]);

export const EVENT_LIMITS = Object.freeze({
  titleMin: 3,
  titleMax: 120,
  bannerUrlMax: 500,
  categoryMax: 50,
  locationMin: 2,
  locationMax: 100,
  priceMax: 100000,
  capacityMin: 1,
  capacityMax: 100000,
  descriptionMin: 20,
  descriptionMax: 5000,
});

export const EVENT_BANNER_MAX_SIZE = 5 * 1024 * 1024;
export const EVENT_BANNER_TYPES = Object.freeze([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
]);

export const EVENT_FORM_DEFAULTS = Object.freeze({
  title: "",
  banner: "",
  category: "",
  location: "",
  date: "",
  price: "",
  capacity: "",
  description: "",
});

const EVENT_FORM_FIELDS = new Set(Object.keys(EVENT_FORM_DEFAULTS));

export const isValidEventId = (value) =>
  typeof value === "string" && EVENT_ID_PATTERN.test(value.trim());

export const getSafeEventBannerUrl = (value) => {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed) || trimmed.startsWith("//")) return null;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname) return null;
    return trimmed;
  } catch {
    return null;
  }
};

export const parseEventDateInput = (value) => {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  const match = EVENT_DATE_PATTERN.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
};

export const getMinimumEventDateInput = (now = Date.now()) =>
  new Date(now + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export const isEventDateInFuture = (value, now = Date.now()) => {
  const date = parseEventDateInput(value);
  return Boolean(date && date.getTime() > now);
};

export const buildEventCreatePayload = (values = {}) => {
  const rawDate =
    typeof values.date === "string" ? values.date.trim() : "";
  const parsedDate = parseEventDateInput(rawDate);

  return {
    title: typeof values.title === "string" ? values.title.trim() : "",
    banner: typeof values.banner === "string" ? values.banner.trim() : "",
    category:
      typeof values.category === "string" ? values.category.trim() : "",
    location:
      typeof values.location === "string" ? values.location.trim() : "",
    date: parsedDate ? parsedDate.toISOString() : rawDate,
    price: Number(values.price),
    capacity: Number(values.capacity),
    description:
      typeof values.description === "string"
        ? values.description.trim()
        : "",
  };
};

export const normalizeEventRecord = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const id = typeof raw._id === "string" ? raw._id.trim() : "";
  if (!isValidEventId(id)) return null;

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  const category =
    typeof raw.category === "string" ? raw.category.trim() : "";
  const location =
    typeof raw.location === "string" ? raw.location.trim() : "";
  const description =
    typeof raw.description === "string" ? raw.description.trim() : "";
  if (!title || !category || !location || !description) return null;

  const date = raw.date instanceof Date ? raw.date : new Date(raw.date);
  if (Number.isNaN(date.getTime())) return null;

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

  return {
    _id: id,
    title,
    banner: typeof raw.banner === "string" ? raw.banner.trim() : "",
    category,
    location,
    date: date.toISOString(),
    price,
    capacity,
    description,
    status:
      typeof raw.status === "string" && raw.status.trim()
        ? raw.status.trim()
        : "pending",
    rejectionReason:
      typeof raw.rejectionReason === "string"
        ? raw.rejectionReason.trim()
        : "",
  };
};

export const normalizeCreatedEvent = (result) => {
  const raw = result?.event;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const id =
    typeof raw._id === "string"
      ? raw._id.trim()
      : typeof result?.insertedId === "string"
        ? result.insertedId.trim()
        : "";

  return normalizeEventRecord({ ...raw, _id: id });
};

export const extractEventFieldErrors = (errors) => {
  const fieldErrors = {};
  if (!Array.isArray(errors)) return fieldErrors;

  for (const issue of errors) {
    const rawPath =
      typeof issue?.path === "string"
        ? issue.path
        : Array.isArray(issue?.path)
          ? issue.path.join(".")
          : "";
    const field = rawPath.trim().split(".")[0];
    if (!EVENT_FORM_FIELDS.has(field) || fieldErrors[field]) continue;

    const rawMessage =
      typeof issue?.message === "string"
        ? issue.message.replace(/\s+/g, " ").trim()
        : "";
    if (!rawMessage) continue;

    fieldErrors[field] =
      rawMessage.length > 240
        ? `${rawMessage.slice(0, 237).trimEnd()}...`
        : rawMessage;
  }

  return fieldErrors;
};

export const getEventCreateError = (error, { fieldErrors = {} } = {}) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (code === "PREMIUM_LIMIT_REACHED") {
    return "Free organizers can create up to 3 events. Upgrade to Tixora Premium for unlimited events.";
  }

  if (status === 400 || code === "VALIDATION_ERROR") {
    return Object.keys(fieldErrors).length > 0
      ? "Please correct the highlighted fields and try again."
      : "Some event details are invalid. Please check your entries and try again.";
  }

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again and retry creating your event.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so new events cannot be created.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE" || code === "FORBIDDEN") {
    return "Only organizer accounts can create events.";
  }

  if (code === "INVALID_RESPONSE") {
    return "Your event may have been created, but the response could not be verified. Check Manage Events before trying again.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  return "Unable to create your event right now. Please try again.";
};

export const formatEventStatus = (value) => {
  if (typeof value !== "string" || !value.trim()) return "Pending";
  const normalized = value.trim().toLowerCase();
  return `${normalized.charAt(0).toUpperCase()}${normalized.slice(1)}`;
};
