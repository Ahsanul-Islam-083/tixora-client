"use server";

import { revalidatePath } from "next/cache";
import { deleteMutation, serverMutation } from "../server";
import {
  buildEventCreatePayload,
  extractEventFieldErrors,
  getEventCreateError,
  normalizeCreatedEvent,
} from "@/utils/eventForm";

const INVALID_RESPONSE_MESSAGE =
  "Your event may have been created, but the response could not be verified. Check Manage Events before trying again.";

const getErrorCode = (error) =>
  typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

const getErrorStatus = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  return Number.isInteger(status) ? status : 0;
};

const buildFailure = (error) => {
  const fieldErrors = extractEventFieldErrors(error?.data?.errors);
  return {
    ok: false,
    status: getErrorStatus(error) || 500,
    code: getErrorCode(error) || "REQUEST_FAILED",
    message: getEventCreateError(error, { fieldErrors }),
    fieldErrors,
  };
};

const buildSuccess = (result) => {
  const event = normalizeCreatedEvent(result);

  if (!event) {
    return {
      ok: false,
      status: 502,
      code: "INVALID_RESPONSE",
      message: INVALID_RESPONSE_MESSAGE,
      fieldErrors: {},
    };
  }

  revalidatePath("/dashboard/organizer/add-event");
  revalidatePath("/dashboard/organizer/manage-events");
  revalidatePath("/dashboard/organizer");
  revalidatePath("/events");
  revalidatePath("/");

  const message =
    typeof result?.message === "string" && result.message.trim()
      ? result.message.trim().slice(0, 200)
      : "Event submitted for admin approval.";

  return { ok: true, message, event };
};

export const createEvent = async (data) => {
  try {
    const result = await serverMutation(
      "/api/events",
      "POST",
      buildEventCreatePayload(data)
    );
    return buildSuccess(result);
  } catch (error) {
    return buildFailure(error);
  }
};

export const updateEvent = async (data, id) => {
  const resData = await serverMutation(`/api/events/${id}`, "PATCH", data);
  return resData;
};

export const deleteEvent = async (id) => {
  const resData = await deleteMutation(`/api/events/${id}`);
  revalidatePath("/dashboard/organizer/manage-events");
  return resData;
};
