import { redirect } from "next/navigation";
import AdminBookingsTable from "@/components/AdminBookingsTable";
import DashboardHeading from "@/components/DashboardHeading";
import { getAdminBookings } from "@/lib/api/admin/data";
import {
  buildAdminBookingsHref,
  getAdminBookingsLoadError,
  parseAdminBookingsSearchParams,
} from "@/utils/adminBookings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Bookings | Tixora",
  description:
    "Search attendee reservations and cancel pending or paid bookings from the admin dashboard.",
  robots: { index: false, follow: false },
};

export default async function AdminBookingsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const filters = parseAdminBookingsSearchParams(resolvedSearchParams);

  let bookings = [];
  let pagination = null;
  let loadError = "";

  try {
    const data = await getAdminBookings(filters);
    bookings = data.bookings;
    pagination = data.pagination;
  } catch (error) {
    console.error(
      "Admin bookings load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getAdminBookingsLoadError(error);
  }

  if (
    !loadError &&
    pagination &&
    filters.page > 1 &&
    (pagination.pages === 0 || filters.page > pagination.pages)
  ) {
    redirect(
      buildAdminBookingsHref(filters, {
        page: pagination.pages > 0 ? pagination.pages : 1,
      })
    );
  }

  return (
    <div>
      <DashboardHeading
        title="Bookings"
        description="Review attendee reservations, inspect payment state, and cancel pending or paid bookings when necessary."
      />
      <AdminBookingsTable
        key={buildAdminBookingsHref(filters)}
        bookings={bookings}
        pagination={pagination}
        filters={filters}
        loadError={loadError}
      />
    </div>
  );
}
