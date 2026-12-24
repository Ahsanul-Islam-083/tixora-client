import { redirect } from "next/navigation";
import AdminEventsTable from "@/components/AdminEventsTable";
import DashboardHeading from "@/components/DashboardHeading";
import { getAdminEvents } from "@/lib/api/admin/data";
import {
  buildAdminEventsHref,
  getAdminEventsLoadError,
  parseAdminEventsSearchParams,
} from "@/utils/adminEvents";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Event Moderation | Tixora",
  description:
    "Review organizer event submissions, approve events for the public catalog, and reject submissions from the admin dashboard.",
  robots: { index: false, follow: false },
};

export default async function AdminEventsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const filters = parseAdminEventsSearchParams(resolvedSearchParams);

  let events = [];
  let pagination = null;
  let loadError = "";

  try {
    const data = await getAdminEvents(filters);
    events = data.events;
    pagination = data.pagination;
  } catch (error) {
    console.error(
      "Admin events load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getAdminEventsLoadError(error);
  }

  if (
    !loadError &&
    pagination &&
    filters.page > 1 &&
    (pagination.pages === 0 || filters.page > pagination.pages)
  ) {
    redirect(
      buildAdminEventsHref(filters, {
        page: pagination.pages > 0 ? pagination.pages : 1,
      })
    );
  }

  return (
    <div>
      <DashboardHeading
        title="Event Moderation"
        description="Review organizer submissions and approve or reject events before they appear in the public catalog."
      />
      <AdminEventsTable
        key={buildAdminEventsHref(filters)}
        events={events}
        pagination={pagination}
        filters={filters}
        loadError={loadError}
      />
    </div>
  );
}
