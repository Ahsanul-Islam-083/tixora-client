import DashboardHeading from "@/components/DashboardHeading";
import ManageEventClient from "./ManageEventClient";
import { myEvents } from "@/lib/api/events/data";
import { getMyEventsLoadError } from "@/utils/manageEvents";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Manage Events | Tixora",
  description:
    "Review approval status, update event details, and remove events hosted by your Tixora organization.",
  robots: { index: false, follow: false },
};

export default async function ManageEventsPage() {
  let events = [];
  let loadError = "";

  try {
    events = await myEvents();
  } catch (error) {
    console.error(
      "Organizer events load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getMyEventsLoadError(error);
  }

  return (
    <div>
      <DashboardHeading
        title="Manage Events"
        description="Track approval status, update event details, and remove events you host."
      />
      <ManageEventClient events={events} loadError={loadError} />
    </div>
  );
}
