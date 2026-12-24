import { redirect } from "next/navigation";
import AdminUsersTable from "@/components/AdminUsersTable";
import DashboardHeading from "@/components/DashboardHeading";
import { getAdminUsers } from "@/lib/api/admin/data";
import { getUser } from "@/lib/api/session";
import {
  buildAdminUsersHref,
  getAdminUsersLoadError,
  parseAdminUsersSearchParams,
} from "@/utils/adminUsers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Users | Tixora",
  description:
    "Search Tixora accounts, update user roles, and block or unblock access from the admin dashboard.",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const filters = parseAdminUsersSearchParams(resolvedSearchParams);

  let users = [];
  let pagination = null;
  let currentUserId = "";
  let loadError = "";

  try {
    const [data, currentUser] = await Promise.all([
      getAdminUsers(filters),
      getUser(),
    ]);
    users = data.users;
    pagination = data.pagination;
    currentUserId = currentUser?.id ? String(currentUser.id) : "";
  } catch (error) {
    console.error(
      "Admin users load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getAdminUsersLoadError(error);
  }

  if (!loadError && pagination) {
    if (filters.page > 1 && (pagination.pages === 0 || filters.page > pagination.pages)) {
      redirect(
        buildAdminUsersHref(filters, {
          page: pagination.pages > 0 ? pagination.pages : 1,
        })
      );
    }
  }

  return (
    <div>
      <DashboardHeading
        title="Users"
        description="Search accounts, update roles, and block or unblock access across Tixora."
      />
      <AdminUsersTable
        key={buildAdminUsersHref(filters)}
        users={users}
        pagination={pagination}
        filters={filters}
        currentUserId={currentUserId}
        loadError={loadError}
      />
    </div>
  );
}
