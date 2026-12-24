import { ApiError, serverFetch } from "../server";
import { normalizeOrganizerBookingsResponse } from "@/utils/organizerBookings";
import { normalizeAttendeeBookingsResponse } from "@/utils/attendeeBookings";

export const getOrganizerBookings = async () => {
  const result = await serverFetch("/api/bookings/organizer");
  const bookings = normalizeOrganizerBookingsResponse(result);

  if (!bookings) {
    throw new ApiError(
      "Organizer bookings response was invalid.",
      502,
      "INVALID_RESPONSE"
    );
  }

  return bookings;
};

export const getMyBookings = async () => {
  const result = await serverFetch("/api/bookings/mine");
  const bookings = normalizeAttendeeBookingsResponse(result);

  if (!bookings) {
    throw new ApiError(
      "Attendee bookings response was invalid.",
      502,
      "INVALID_RESPONSE"
    );
  }

  return bookings;
};
