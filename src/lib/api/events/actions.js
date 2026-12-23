"use server";

import { revalidatePath } from "next/cache";
import { deleteMutation, serverMutation } from "../server";
import {
  buildEventCreatePayload,
  extractEventFieldErrors,
  getEventCreateError,
  isValidEventId,
  normalizeCreatedEvent,
} from "@/utils/eventForm";
import {
  getEventDeleteError,
  getEventUpdateError,
  normalizeUpdatedEvent,
} from "@/utils/manageEvents";

const CREATE_INVALID_RESPONSE_MESSAGE =
  "Your event may have been created, but the response could not be verified. Check Manage Events before trying again.";
const UPDATE_INVALID_RESPONSE_MESSAGE =
  "Your event may have been updated, but the response could not be verified. Refresh the page before trying again.";
const DELETE_INVALID_RESPONSE_MESSAGE =
  "Your event may have been deleted, but the response could not be verified. Refresh the page to confirm.";

const getErrorCode = (error) =>
  typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

const getErrorStatus = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  return Number.isInteger(status) ? status : 0;
};

const getSuccessMessage = (result, fallback) =>
  typeof result?.message === "string" && result.message.trim()
    ? result.message.trim().slice(0, 200)
    : fallback;

const revalidateEventPaths = (id) => {
  revalidatePath("/dashboard/organizer/add-event");
  revalidatePath("/dashboard/organizer/manage-events");
  revalidatePath("/dashboard/organizer");
  revalidatePath("/events");
  if (id) revalidatePath(`/events/${id}`);
  revalidatePath("/");
};

const buildFailure = (error, getMessage) => {
  const fieldErrors = extractEventFieldErrors(error?.data?.errors);
  return {
    ok: false,
    status: getErrorStatus(error) || 500,
    code: getErrorCode(error) || "REQUEST_FAILED",
    message: getMessage(error, { fieldErrors }),
    fieldErrors,
  };
};

const buildInvalidIdFailure = (message) => ({
  ok: false,
  status: 400,
  code: "INVALID_EVENT_ID",
  message,
  fieldErrors: {},
});

export const createEvent = async (data) => {
  try {
    const result = await serverMutation(
      "/api/events",
      "POST",
      buildEventCreatePayload(data)
    );
    const event = normalizeCreatedEvent(result);

    if (!event) {
      return {
        ok: false,
        status: 502,
        code: "INVALID_RESPONSE",
        message: CREATE_INVALID_RESPONSE_MESSAGE,
        fieldErrors: {},
      };
    }

    revalidateEventPaths(event._id);
    return {
      ok: true,
      message: getSuccessMessage(
        result,
        "Event submitted for admin approval."
      ),
      event,
    };
  } catch (error) {
    return buildFailure(error, getEventCreateError);
  }
};

export const updateEvent = async (id, data) => {
  const normalizedId = typeof id === "string" ? id.trim() : "";
  if (!isValidEventId(normalizedId)) {
    return buildInvalidIdFailure(
      "This event reference is invalid. Refresh the page and try again."
    );
  }

  try {
    const result = await serverMutation(
      `/api/events/${encodeURIComponent(normalizedId)}`,
      "PATCH",
      buildEventCreatePayload(data)
    );
    const event = normalizeUpdatedEvent(result, normalizedId);

    if (!event) {
      return {
        ok: false,
        status: 502,
        code: "INVALID_RESPONSE",
        message: UPDATE_INVALID_RESPONSE_MESSAGE,
        fieldErrors: {},
      };
    }

    revalidateEventPaths(event._id);
    return {
      ok: true,
      message: getSuccessMessage(
        result,
        "Event updated and submitted for admin approval."
      ),
      event,
    };
  } catch (error) {
    return buildFailure(error, getEventUpdateError);
  }
};

export const deleteEvent = async (id) => {
  const normalizedId = typeof id === "string" ? id.trim() : "";
  if (!isValidEventId(normalizedId)) {
    return buildInvalidIdFailure(
      "This event reference is invalid. Refresh the page and try again."
    );
  }

  try {
    const result = await deleteMutation(
      `/api/events/${encodeURIComponent(normalizedId)}`
    );
    const deletedId =
      typeof result?.deletedId === "string" ? result.deletedId.trim() : "";

    if (
      !isValidEventId(deletedId) ||
      deletedId.toLowerCase() !== normalizedId.toLowerCase()
    ) {
      return {
        ok: false,
        status: 502,
        code: "INVALID_RESPONSE",
        message: DELETE_INVALID_RESPONSE_MESSAGE,
        fieldErrors: {},
      };
    }

    revalidateEventPaths(deletedId);
    return {
      ok: true,
      message: getSuccessMessage(result, "Event deleted successfully."),
      deletedId,
    };
  } catch (error) {
    return buildFailure(error, getEventDeleteError);
  }
};
