"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import {
  FaBan,
  FaCheckCircle,
  FaCrown,
  FaExclamationTriangle,
  FaInfoCircle,
  FaRedo,
  FaSearch,
  FaShieldAlt,
  FaTimes,
  FaUserCog,
  FaUsers,
} from "react-icons/fa";
import BlockUserModal from "@/components/BlockUserModal";
import ChangeUserRoleModal from "@/components/ChangeUserRoleModal";
import Pagination from "@/components/Pagination";
import {
  ADMIN_USER_ROLE_OPTIONS,
  ADMIN_USER_STATUS_OPTIONS,
  ADMIN_USERS_SORT_OPTIONS,
  adminUserMatchesFilters,
  buildAdminUsersHref,
  formatAdminUserAccessStatus,
  formatAdminUserDate,
  formatAdminUserRole,
  hasActiveAdminUserFilters,
  normalizeAdminUsersFilters,
} from "@/utils/adminUsers";
import { getUserInitials } from "@/utils/userDisplay";

const ROLE_TONES = {
  attendee: {
    badge: "border-pink-500/20 bg-pink-500/10 text-pink-300",
    icon: FaUsers,
  },
  organizer: {
    badge: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
    icon: FaUsers,
  },
  admin: {
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    icon: FaShieldAlt,
  },
};

const NOTICE_TONES = {
  success: {
    wrapper: "border-green-500/20 bg-green-500/[0.06] text-green-100",
    icon: "text-green-400",
    Icon: FaCheckCircle,
  },
  info: {
    wrapper: "border-indigo-500/20 bg-indigo-500/[0.06] text-indigo-100",
    icon: "text-indigo-300",
    Icon: FaInfoCircle,
  },
};

const inputClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/40 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/15 disabled:cursor-not-allowed disabled:opacity-60";

const formatCount = (value) =>
  Number.isFinite(value) ? Math.trunc(value).toLocaleString("en-US") : "0";

const sameUserId = (left, right) =>
  String(left || "").toLowerCase() === String(right || "").toLowerCase();

function AdminUsersLoadError({ message }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div className="mt-6 max-w-3xl">
      <section
        role="alert"
        className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-6 text-center sm:p-8"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
          <FaExclamationTriangle size={22} aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-white">Users unavailable</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          {message}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          disabled={isPending}
          className="mt-5 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FaRedo
            size={11}
            aria-hidden="true"
            className={isPending ? "animate-spin" : ""}
          />
          {isPending ? "Refreshing..." : "Try Again"}
        </button>
      </section>
    </div>
  );
}

function AdminUserAvatar({ user }) {
  if (user.image) {
    return (
      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/10 bg-slate-950/60">
        <Image
          src={user.image}
          alt=""
          width={40}
          height={40}
          unoptimized
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pink-500/20 bg-pink-500/10 text-xs font-bold text-pink-200"
    >
      {getUserInitials(user)}
    </span>
  );
}

function RoleBadge({ role }) {
  const tone = ROLE_TONES[role] || ROLE_TONES.attendee;
  const Icon = tone.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tone.badge}`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatAdminUserRole(role)}
    </span>
  );
}

function AccessBadge({ isBlocked }) {
  const Icon = isBlocked ? FaBan : FaCheckCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
        isBlocked
          ? "border-red-500/20 bg-red-500/10 text-red-300"
          : "border-green-500/20 bg-green-500/10 text-green-300"
      }`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatAdminUserAccessStatus(isBlocked)}
    </span>
  );
}

function AdminUsersBoard({
  initialUsers,
  pagination,
  appliedFilters,
  currentUserId,
}) {
  const router = useRouter();
  const [searchDraft, setSearchDraft] = useState(appliedFilters.search);
  const [changingUser, setChangingUser] = useState(null);
  const [blockingUser, setBlockingUser] = useState(null);
  const [notice, setNotice] = useState(null);
  const [isNavigating, startNavigation] = useTransition();
  const [isRefreshing, startRefresh] = useTransition();
  const [optimisticUsers, applyOptimisticUpdate] = useOptimistic(
    initialUsers,
    (currentUsers, action) => {
      if (!action || typeof action !== "object") return currentUsers;
      if (action.type === "remove") {
        return currentUsers.filter(
          (user) => !sameUserId(user.id, action.id)
        );
      }
      if (action.type === "update") {
        return currentUsers
          .map((user) =>
            sameUserId(user.id, action.user.id) ? action.user : user
          )
          .filter((user) => adminUserMatchesFilters(user, appliedFilters));
      }
      return currentUsers;
    }
  );

  const hasFilters = hasActiveAdminUserFilters(appliedFilters);
  const showClear = hasFilters || searchDraft.trim() !== "";
  const noticeTone = notice
    ? NOTICE_TONES[notice.tone] || NOTICE_TONES.info
    : null;
  const isActionBusy = isRefreshing || isNavigating;
  const totalUsers = pagination.total;
  const totalLabel = `${formatCount(totalUsers)} ${
    hasFilters ? "matching" : "total"
  } ${totalUsers === 1 ? "user" : "users"}`;

  const navigateWithFilters = (updates = {}) => {
    const nextFilters = normalizeAdminUsersFilters({
      ...appliedFilters,
      search: searchDraft,
      page: 1,
      ...updates,
    });
    startNavigation(() => {
      router.push(buildAdminUsersHref(nextFilters), { scroll: false });
    });
  };

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault();
    navigateWithFilters();
  };

  const handleFilterChange = (field) => (changeEvent) => {
    navigateWithFilters({ [field]: changeEvent.target.value });
  };

  const handleClearFilters = () => {
    setSearchDraft("");
    const nextFilters = normalizeAdminUsersFilters({
      ...appliedFilters,
      search: "",
      role: "all",
      blocked: "all",
      page: 1,
    });
    startNavigation(() => {
      router.push(buildAdminUsersHref(nextFilters), { scroll: false });
    });
  };

  const openRoleDialog = (user) => {
    setNotice(null);
    setChangingUser(user);
  };

  const openBlockDialog = (user) => {
    setNotice(null);
    setBlockingUser(user);
  };

  const handleRoleChanged = (updatedUser, message) => {
    setChangingUser(null);
    setNotice({
      tone: "success",
      message: message || "User role updated.",
    });
    startRefresh(() => {
      applyOptimisticUpdate({ type: "update", user: updatedUser });
      router.refresh();
    });
  };

  const handleBlockChanged = (updatedUser, message) => {
    setBlockingUser(null);
    setNotice({
      tone: "success",
      message:
        message ||
        (updatedUser.isBlocked
          ? "User blocked successfully."
          : "User unblocked successfully."),
    });
    startRefresh(() => {
      applyOptimisticUpdate({ type: "update", user: updatedUser });
      router.refresh();
    });
  };

  const handleMissing = (missingId, message) => {
    setChangingUser(null);
    setBlockingUser(null);
    setNotice({
      tone: "info",
      message:
        message ||
        "This user no longer exists and was removed from the list.",
    });
    startRefresh(() => {
      applyOptimisticUpdate({ type: "remove", id: missingId });
      router.refresh();
    });
  };

  return (
    <div>
      {notice && noticeTone && (
        <div
          role="status"
          className={`mt-6 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm leading-relaxed ${noticeTone.wrapper}`}
        >
          <noticeTone.Icon
            size={15}
            aria-hidden="true"
            className={`mt-1 shrink-0 ${noticeTone.icon}`}
          />
          <p className="min-w-0 flex-1 break-words">{notice.message}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="shrink-0 cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
          >
            <FaTimes size={11} aria-hidden="true" />
          </button>
        </div>
      )}

      <section
        aria-labelledby="admin-users-heading"
        aria-busy={isRefreshing}
        className={`overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl ${
          notice ? "mt-5" : "mt-6"
        }`}
      >
        <div className="flex flex-col gap-3 border-b border-white/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <h2
              id="admin-users-heading"
              className="text-base font-bold text-white"
            >
              User Accounts
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Search accounts, update roles, and control access.
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300">
            <FaUsers size={10} aria-hidden="true" />
            {totalLabel}
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          aria-label="Filter users"
          className="border-b border-white/5 p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <div className="min-w-0 md:col-span-2 xl:col-span-1">
              <label
                htmlFor="admin-user-search"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Search users
              </label>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <FaSearch
                    size={12}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="admin-user-search"
                    type="search"
                    value={searchDraft}
                    onChange={(changeEvent) =>
                      setSearchDraft(changeEvent.target.value)
                    }
                    maxLength={100}
                    autoComplete="off"
                    placeholder="Name or email"
                    disabled={isNavigating}
                    className={`${inputClassName} pl-10`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isNavigating}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-4 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isNavigating ? "Updating..." : "Search"}
                </button>
              </div>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="admin-user-role"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Role
              </label>
              <select
                id="admin-user-role"
                value={appliedFilters.role}
                onChange={handleFilterChange("role")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_USER_ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="admin-user-status"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Status
              </label>
              <select
                id="admin-user-status"
                value={appliedFilters.blocked}
                onChange={handleFilterChange("blocked")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_USER_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="admin-user-sort"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Sort by
              </label>
              <select
                id="admin-user-sort"
                value={appliedFilters.sort}
                onChange={handleFilterChange("sort")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_USERS_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {showClear && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleClearFilters}
                disabled={isNavigating}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Clear Filters
              </button>
            </div>
          )}
        </form>

        {optimisticUsers.length === 0 ? (
          <div className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
              {hasFilters ? (
                <FaSearch size={17} aria-hidden="true" />
              ) : (
                <FaUsers size={17} aria-hidden="true" />
              )}
            </div>
            <h3 className="mt-4 text-base font-bold text-white">
              {hasFilters
                ? "No users match your filters"
                : "No users found"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
              {hasFilters
                ? "Try a different name, email, role, or access status, or clear the filters to see all accounts."
                : "New Tixora registrations will appear here when accounts are created."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                disabled={isNavigating}
                className="mt-5 inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table
                aria-label="Tixora users"
                className="w-full min-w-[920px] border-collapse text-left"
              >
                <thead>
                  <tr className="border-b border-white/5 bg-slate-950/30">
                    {["User", "Role", "Status", "Joined", "Actions"].map(
                      (heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 first:pl-6 last:pr-6"
                        >
                          {heading}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {optimisticUsers.map((user) => {
                    const isSelf = sameUserId(user.id, currentUserId);

                    return (
                      <tr
                        key={user.id}
                        className="border-b border-white/5 align-top transition-colors last:border-b-0 hover:bg-white/[0.025]"
                      >
                        <th scope="row" className="px-5 py-4 pl-6 font-normal">
                          <div className="flex items-start gap-3">
                            <AdminUserAvatar user={user} />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="max-w-[220px] break-words font-bold text-white">
                                  {user.name}
                                </p>
                                {isSelf && (
                                  <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                                    You
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 max-w-[230px] break-all text-xs text-slate-400">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </th>
                        <td className="px-5 py-4">
                          <div className="flex flex-col items-start gap-1.5">
                            <RoleBadge role={user.role} />
                            {user.isPremium && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-yellow-300">
                                <FaCrown size={8} aria-hidden="true" />
                                Premium
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <AccessBadge isBlocked={user.isBlocked} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                          {user.createdAt ? (
                            <time dateTime={user.createdAt}>
                              {formatAdminUserDate(user.createdAt)}
                            </time>
                          ) : (
                            <span className="text-slate-500">
                              Not available
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 pr-6 align-top">
                          {isSelf ? (
                            <span className="inline-flex items-start gap-1.5 text-xs font-medium text-slate-500">
                              <FaShieldAlt
                                size={10}
                                aria-hidden="true"
                                className="mt-0.5 shrink-0"
                              />
                              Current account
                            </span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openRoleDialog(user)}
                                disabled={isActionBusy}
                                aria-label={`Change role for ${user.name}`}
                                title={`Change role for ${user.name}`}
                                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3 text-xs font-semibold text-indigo-300 transition-colors hover:border-indigo-400/40 hover:bg-indigo-500/20 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <FaUserCog size={10} aria-hidden="true" />
                                Change Role
                              </button>
                              <button
                                type="button"
                                onClick={() => openBlockDialog(user)}
                                disabled={isActionBusy}
                                aria-label={`${user.isBlocked ? "Unblock" : "Block"} ${user.name}`}
                                title={`${user.isBlocked ? "Unblock" : "Block"} ${user.name}`}
                                className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                                  user.isBlocked
                                    ? "border-green-500/20 bg-green-500/10 text-green-300 hover:border-green-400/40 hover:bg-green-500/20 hover:text-green-200 focus-visible:outline-green-400"
                                    : "border-red-500/20 bg-red-500/10 text-red-300 hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200 focus-visible:outline-red-400"
                                }`}
                              >
                                {user.isBlocked ? (
                                  <FaCheckCircle
                                    size={10}
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <FaBan size={10} aria-hidden="true" />
                                )}
                                {user.isBlocked ? "Unblock" : "Block"}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                <Pagination
                  page={pagination.page}
                  pages={pagination.pages}
                  ariaLabel="User list pagination"
                  buildHref={(page) =>
                    buildAdminUsersHref(appliedFilters, { page })
                  }
                />
              </div>
            )}
          </>
        )}
      </section>

      {changingUser && (
        <ChangeUserRoleModal
          key={`role-${changingUser.id}-${changingUser.role}`}
          user={changingUser}
          onClose={() => setChangingUser(null)}
          onRoleChanged={handleRoleChanged}
          onMissing={handleMissing}
        />
      )}

      {blockingUser && (
        <BlockUserModal
          key={`block-${blockingUser.id}-${blockingUser.isBlocked}`}
          user={blockingUser}
          onClose={() => setBlockingUser(null)}
          onBlockChanged={handleBlockChanged}
          onMissing={handleMissing}
        />
      )}
    </div>
  );
}

export default function AdminUsersTable({
  users = [],
  pagination,
  filters = {},
  currentUserId = "",
  loadError = "",
}) {
  if (loadError) {
    return <AdminUsersLoadError message={loadError} />;
  }

  const normalizedFilters = normalizeAdminUsersFilters(filters);
  const safePagination = pagination || {
    page: normalizedFilters.page,
    limit: normalizedFilters.limit,
    total: users.length,
    pages: users.length > 0 ? 1 : 0,
    hasNextPage: false,
    hasPrevPage: false,
  };

  return (
    <AdminUsersBoard
      initialUsers={users}
      pagination={safePagination}
      appliedFilters={normalizedFilters}
      currentUserId={currentUserId}
    />
  );
}
