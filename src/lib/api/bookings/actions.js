"use server";

import { revalidatePath } from "next/cache";
import { serverMutation } from "../server";
import {
  getBookingCompleteError,
  isValidBookingId,
  normalizeUpdatedBooking,
} from "@/utils/organizerBookings";

const INVALID_RESPONSE_MESSAGE =
  "This booking may have been completed, but the response could not be verified. Refresh the page to confirm.";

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

const revalidateBookingPaths = () => {
  revalidatePath("/dashboard/organizer");
  revalidatePath("/dashboard/organizer/attendees");
};

export const completeBooking = async (id) => {
  const normalizedId = typeof id === "string" ? id.trim() : "";
  if (!isValidBookingId(normalizedId)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_BOOKING_ID",
      message:
        "This booking reference is invalid. Refresh the page and try again.",
    };
  }

  try {
    const result = await serverMutation(
      `/api/bookings/${encodeURIComponent(normalizedId)}/complete`,
      "PATCH",
      {}
    );
    const booking = normalizeUpdatedBooking(result, normalizedId);

    if (!booking) {
      return {
        ok: false,
        status: 502,
        code: "INVALID_RESPONSE",
        message: INVALID_RESPONSE_MESSAGE,
      };
    }

    revalidateBookingPaths();
    return {
      ok: true,
      message: getSuccessMessage(result, "Booking marked as completed."),
      booking,
    };
  } catch (error) {
    return {
      ok: false,
      status: getErrorStatus(error) || 500,
      code: getErrorCode(error) || "REQUEST_FAILED",
      message: getBookingCompleteError(error),
    };
  }
};
