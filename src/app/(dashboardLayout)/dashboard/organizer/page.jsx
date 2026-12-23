import DashboardHeading from "@/components/DashboardHeading";
import OrganizerOverviewItems from "@/components/OrganizerOverviewItems";
import { fetchOrganizerStats } from "@/lib/api/stats/data";
import { getOrganizerStatsLoadError } from "@/utils/organizerStats";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Organizer Overview | Tixora",
  description:
    "Track hosted events, ticket sales, unique attendees, revenue, and premium access from your Tixora organizer dashboard.",
  robots: { index: false, follow: false },
};

export default async function OrganizerOverviewPage() {
  let stats = null;
  let loadError = "";

  try {
    stats = await fetchOrganizerStats();
  } catch (error) {
    console.error(
      "Organizer stats load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getOrganizerStatsLoadError(error);
  }

  return (
    <div>
      <DashboardHeading
        title="Overview"
        description="Track your events, ticket sales, attendees, and revenue at a glance."
      />
      <OrganizerOverviewItems stats={stats} loadError={loadError} />
    </div>
  );
}
