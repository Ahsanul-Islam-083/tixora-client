import { ApiError, serverFetch } from "../server";
import { normalizeOrganizerBookingsResponse } from "@/utils/organizerBookings";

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
