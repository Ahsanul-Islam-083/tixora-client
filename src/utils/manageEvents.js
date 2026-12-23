import {
  getSafeEventBannerUrl,
  isValidEventId,
  normalizeEventRecord,
} from "./eventForm.js";

export const getEventDateInputValue = (value) => {
  if (!value) return "";

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

export const getEventFormValues = (event) => ({
  title: typeof event?.title === "string" ? event.title : "",
  banner: getSafeEventBannerUrl(event?.banner) || "",
  category: typeof event?.category === "string" ? event.category : "",
  location: typeof event?.location === "string" ? event.location : "",
  date: getEventDateInputValue(event?.date),
  price: Number.isFinite(event?.price) ? String(event.price) : "",
  capacity: Number.isFinite(event?.capacity) ? String(event.capacity) : "",
  description:
    typeof event?.description === "string" ? event.description : "",
});

export const normalizeMyEventsResponse = (result) => {
  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result) ||
    !Array.isArray(result.events)
  ) {
    return null;
  }

  const events = [];
  const seenIds = new Set();

  for (const raw of result.events) {
    const event = normalizeEventRecord(raw);
    if (!event || seenIds.has(event._id)) return null;
    seenIds.add(event._id);
    events.push(event);
  }

  return events;
};

export const normalizeUpdatedEvent = (result, expectedId) => {
  if (!isValidEventId(expectedId)) return null;

  const event = normalizeEventRecord(result?.event);
  if (
    !event ||
    event._id.toLowerCase() !== expectedId.trim().toLowerCase()
  ) {
    return null;
  }

  return event;
};

export const getMyEventsLoadError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session could not be verified. Sign in again and reload this page.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so your events cannot be loaded.";
  }

  if (status === 403 || code === "FORBIDDEN_ROLE") {
    return "Only organizer accounts can manage events.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (status === 502 || code === "INVALID_RESPONSE") {
    return "We received an unexpected response while loading your events. Please try again.";
  }

  return "We couldn't load your events right now. Please try again.";
};

export const getEventUpdateError = (error, { fieldErrors = {} } = {}) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 400 || code === "VALIDATION_ERROR") {
    return Object.keys(fieldErrors).length > 0
      ? "Please correct the highlighted fields and try again."
      : "Some event details are invalid. Please check your entries and try again.";
  }

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again and retry updating this event.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so event changes cannot be saved.";
  }

  if (code === "FORBIDDEN_ROLE") {
    return "Only organizer accounts can update events.";
  }

  if (status === 403 || code === "FORBIDDEN") {
    return "You can only update events that belong to your organization.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This event no longer exists. Refresh the page to update your list.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (code === "INVALID_RESPONSE") {
    return "The event may have been updated, but the response could not be verified. Refresh the page before trying again.";
  }

  return "Unable to update your event right now. Please try again.";
};

export const getEventDeleteError = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  const code =
    typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

  if (status === 400 || code === "VALIDATION_ERROR" || code === "INVALID_ID") {
    return "This event reference is invalid. Refresh the page and try again.";
  }

  if (status === 401 || code === "UNAUTHORIZED") {
    return "Your session has expired. Sign in again and retry deleting this event.";
  }

  if (code === "ACCOUNT_BLOCKED") {
    return "Your account has been blocked, so events cannot be deleted.";
  }

  if (code === "FORBIDDEN_ROLE") {
    return "Only organizer accounts can delete events.";
  }

  if (status === 403 || code === "FORBIDDEN") {
    return "You can only delete events that belong to your organization.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return "This event no longer exists. Refresh the page to update your list.";
  }

  if (status === 409 || code === "EVENT_HAS_ACTIVE_BOOKINGS") {
    return "This event has active bookings and cannot be deleted.";
  }

  if (status === 503 || code === "API_UNREACHABLE") {
    return "Unable to reach the Tixora server. Check your connection and try again.";
  }

  if (code === "INVALID_RESPONSE") {
    return "The event may have been deleted, but the response could not be verified. Refresh the page to confirm.";
  }

  return "Unable to delete your event right now. Please try again.";
};
