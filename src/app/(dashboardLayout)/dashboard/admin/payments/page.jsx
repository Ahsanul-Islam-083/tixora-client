import { redirect } from "next/navigation";
import AdminPaymentsTable from "@/components/AdminPaymentsTable";
import DashboardHeading from "@/components/DashboardHeading";
import { getAdminPayments } from "@/lib/api/admin/data";
import {
  buildAdminPaymentsHref,
  getAdminPaymentsLoadError,
  parseAdminPaymentsSearchParams,
} from "@/utils/adminPayments";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Payments | Tixora",
  description:
    "Review ticket purchases and organizer premium subscriptions across Tixora from the admin dashboard.",
  robots: { index: false, follow: false },
};

export default async function AdminPaymentsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const filters = parseAdminPaymentsSearchParams(resolvedSearchParams);

  let payments = [];
  let pagination = null;
  let loadError = "";

  try {
    const data = await getAdminPayments(filters);
    payments = data.payments;
    pagination = data.pagination;
  } catch (error) {
    console.error(
      "Admin payments load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getAdminPaymentsLoadError(error);
  }

  if (
    !loadError &&
    pagination &&
    filters.page > 1 &&
    (pagination.pages === 0 || filters.page > pagination.pages)
  ) {
    redirect(
      buildAdminPaymentsHref(filters, {
        page: pagination.pages > 0 ? pagination.pages : 1,
      })
    );
  }

  return (
    <div>
      <DashboardHeading
        title="Payments"
        description="Search ticket purchases and premium subscriptions, then review payer, status, amount, and transaction details."
      />
      <AdminPaymentsTable
        key={buildAdminPaymentsHref(filters)}
        payments={payments}
        pagination={pagination}
        filters={filters}
        loadError={loadError}
      />
    </div>
  );
}
