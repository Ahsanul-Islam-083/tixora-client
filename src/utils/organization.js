const ORGANIZATION_ID_PATTERN = /^[a-f\d]{24}$/i;
const ORGANIZATION_FIELDS = new Set([
  "organizationName",
  "logo",
  "website",
  "description",
]);

export const ORGANIZATION_LIMITS = Object.freeze({
  nameMin: 2,
  nameMax: 100,
  descriptionMin: 20,
  descriptionMax: 2000,
  urlMax: 500,
});

export const isValidOrganizationId = (value) =>
  typeof value === "string" &&
  ORGANIZATION_ID_PATTERN.test(value.trim());

export const getSafeOrganizationUrl = (value) => {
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

export const getSafeOrganizationImageUrl = (value) => {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  return getSafeOrganizationUrl(trimmed);
};

export const normalizeOrganizationRecord = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const id = typeof value._id === "string" ? value._id.trim() : "";
  if (!isValidOrganizationId(id)) return null;

  if (
    typeof value.organizationName !== "string" ||
    !value.organizationName.trim() ||
    typeof value.description !== "string"
  ) {
    return null;
  }

  return {
    _id: id,
    organizationName: value.organizationName.trim(),
    logo: typeof value.logo === "string" ? value.logo.trim() : "",
    website: typeof value.website === "string" ? value.website.trim() : "",
    description: value.description.trim(),
    status:
      typeof value.status === "string" && value.status.trim()
        ? value.status.trim()
        : "active",
    updatedAt:
      value.updatedAt instanceof Date
        ? value.updatedAt.toISOString()
        : typeof value.updatedAt === "string"
          ? value.updatedAt
          : null,
  };
};

export const getOrganizationFormValues = (organization) => ({
  organizationName:
    typeof organization?.organizationName === "string"
      ? organization.organizationName
      : "",
  website:
    typeof organization?.website === "string" ? organization.website : "",
  description:
    typeof organization?.description === "string"
      ? organization.description
      : "",
});

export const extractOrganizationFieldErrors = (errors) => {
  const fieldErrors = {};
  if (!Array.isArray(errors)) return fieldErrors;

  for (const issue of errors) {
    const field = typeof issue?.path === "string" ? issue.path.trim() : "";
    if (!ORGANIZATION_FIELDS.has(field) || fieldErrors[field]) continue;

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

export const getOrganizationLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so your organization profile cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only organizer accounts can manage an organization profile.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading your organization profile. Please try again.";
  }

  return "We couldn't load your organization profile right now. Please try again.";
};

export const getOrganizationMutationError = (error, { fieldErrors = {} } = {}) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 400 || code === "VALIDATION_ERROR") {
    return Object.keys(fieldErrors).length > 0
      ? "Please correct the highlighted fields and try again."
      : "Some organization details are invalid. Please check your entries and try again.";
  }

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again and retry your changes.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so organization changes cannot be saved.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE" || code === "FORBIDDEN") {
    return "You can only manage the organization profile that belongs to your organizer account.";
  }

  if (status === 409 || code === "ORGANIZATION_EXISTS") {
    return "You already have an organization profile. Refresh the page to load and edit it.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This organization profile no longer exists. Refresh the page to continue.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  return "Unable to save your organization profile right now. Please try again.";
};

export const formatOrganizationUpdatedAt = (value) => {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

export const formatOrganizationStatus = (value) => {
  if (typeof value !== "string" || !value.trim()) return "Active";
  const normalized = value.trim().toLowerCase();
  return `${normalized.charAt(0).toUpperCase()}${normalized.slice(1)}`;
};
