import DashboardHeading from "@/components/DashboardHeading";
import TicketsTable from "@/components/TicketsTable";
import { getMyBookings } from "@/lib/api/bookings/data";
import { getAttendeeBookingsLoadError } from "@/utils/attendeeBookings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Tickets | Tixora",
  description:
    "Review your Tixora event bookings, ticket details, payment statuses, and cancellation options.",
  robots: { index: false, follow: false },
};

export default async function AttendeeTicketsPage() {
  let bookings = [];
  let loadError = "";

  try {
    bookings = await getMyBookings();
  } catch (error) {
    console.error(
      "Attendee bookings load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getAttendeeBookingsLoadError(error);
  }

  return (
    <div>
      <DashboardHeading
        title="My Tickets"
        description="Review your bookings, ticket details, and cancellation options."
      />
      <TicketsTable bookings={bookings} loadError={loadError} />
    </div>
  );
}
