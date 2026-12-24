import AttendeeOverviewItems from "@/components/AttendeeOverviewItems";
import DashboardHeading from "@/components/DashboardHeading";
import { getMyBookings } from "@/lib/api/bookings/data";
import { fetchAttendeeStats } from "@/lib/api/stats/data";
import {
  getAttendeeBookingsLoadError,
  getUpcomingAttendeeBookings,
} from "@/utils/attendeeBookings";
import { getAttendeeStatsLoadError } from "@/utils/attendeeStats";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Overview | Tixora",
  description:
    "Track your event spending, booked tickets, upcoming plans, and payment history from your Tixora attendee dashboard.",
  robots: { index: false, follow: false },
};

export default async function AttendeeOverviewPage() {
  const [statsResult, bookingsResult] = await Promise.allSettled([
    fetchAttendeeStats(),
    getMyBookings(),
  ]);

  let stats = null;
  let statsError = "";

  if (statsResult.status === "fulfilled") {
    stats = statsResult.value;
  } else {
    console.error(
      "Attendee stats load failed:",
      statsResult.reason?.code || statsResult.reason?.status || "unknown"
    );
    statsError = getAttendeeStatsLoadError(statsResult.reason);
  }

  let upcomingBookings = [];
  let bookingsError = "";

  if (bookingsResult.status === "fulfilled") {
    upcomingBookings = getUpcomingAttendeeBookings(
      bookingsResult.value,
      new Date().toISOString(),
      3
    );
  } else {
    console.error(
      "Attendee bookings load failed:",
      bookingsResult.reason?.code || bookingsResult.reason?.status || "unknown"
    );
    bookingsError = getAttendeeBookingsLoadError(bookingsResult.reason);
  }

  return (
    <div>
      <DashboardHeading
        title="Overview"
        description="Track your spending, upcoming events, and booked tickets at a glance."
      />
      <AttendeeOverviewItems
        stats={stats}
        upcomingBookings={upcomingBookings}
        statsError={statsError}
        bookingsError={bookingsError}
      />
    </div>
  );
}
