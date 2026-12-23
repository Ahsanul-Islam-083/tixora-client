import AttendeesTable from "@/components/AttendeesTable";
import DashboardHeading from "@/components/DashboardHeading";
import { getOrganizerBookings } from "@/lib/api/bookings/data";
import { getOrganizerBookingsLoadError } from "@/utils/organizerBookings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Attendees | Tixora",
  description:
    "Review attendees and ticket bookings for your Tixora events, then mark paid bookings as completed.",
  robots: { index: false, follow: false },
};

export default async function OrganizerAttendeesPage() {
  let bookings = [];
  let loadError = "";

  try {
    bookings = await getOrganizerBookings();
  } catch (error) {
    console.error(
      "Organizer bookings load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getOrganizerBookingsLoadError(error);
  }

  return (
    <div>
      <DashboardHeading
        title="Attendees"
        description="Review ticket buyers across your events and mark paid bookings as completed."
      />
      <AttendeesTable bookings={bookings} loadError={loadError} />
    </div>
  );
}
