import AdminOverviewItems from "@/components/AdminOverviewItems";
import DashboardHeading from "@/components/DashboardHeading";
import { fetchAdminStats } from "@/lib/api/admin/data";
import { getAdminStatsLoadError } from "@/utils/adminStats";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Overview | Tixora",
  description:
    "Monitor users, events, bookings, payments, and revenue across the Tixora platform.",
  robots: { index: false, follow: false },
};

export default async function AdminOverviewPage() {
  let stats = null;
  let loadError = "";

  try {
    stats = await fetchAdminStats();
  } catch (error) {
    console.error(
      "Admin stats load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getAdminStatsLoadError(error);
  }

  return (
    <div>
      <DashboardHeading
        title="Overview"
        description="Monitor users, events, bookings, payments, and revenue across the platform."
      />
      <AdminOverviewItems stats={stats} loadError={loadError} />
    </div>
  );
}
