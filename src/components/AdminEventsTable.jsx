"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaInfoCircle,
  FaRedo,
  FaSearch,
  FaTimes,
  FaTimesCircle,
} from "react-icons/fa";
import ApproveEventModal from "@/components/ApproveEventModal";
import Pagination from "@/components/Pagination";
import RejectEventModal from "@/components/RejectEventModal";
import {
  ADMIN_EVENT_STATUS_OPTIONS,
  ADMIN_EVENTS_SORT_OPTIONS,
  adminEventMatchesFilters,
  buildAdminEventsHref,
  canAdminApproveEvent,
  canAdminRejectEvent,
  formatAdminEventDate,
  formatAdminEventStatus,
  hasActiveAdminEventFilters,
  normalizeAdminEventsFilters,
} from "@/utils/adminEvents";
import { formatEventPrice } from "@/utils/eventDisplay";

const STATUS_TONES = {
  pending: {
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    icon: FaClock,
  },
  approved: {
    badge: "border-green-500/20 bg-green-500/10 text-green-300",
    icon: FaCheckCircle,
  },
  rejected: {
    badge: "border-red-500/20 bg-red-500/10 text-red-300",
    icon: FaTimesCircle,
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

const sameEventId = (left, right) =>
  String(left || "").toLowerCase() === String(right || "").toLowerCase();

function AdminEventsLoadError({ message }) {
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
        <h2 className="mt-4 text-xl font-bold text-white">
          Events unavailable
        </h2>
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

function EventStatusBadge({ status }) {
  const key =
    typeof status === "string" && STATUS_TONES[status] ? status : "pending";
  const tone = STATUS_TONES[key];
  const Icon = tone.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tone.badge}`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatAdminEventStatus(status)}
    </span>
  );
}

function AdminEventsBoard({ initialEvents, pagination, appliedFilters }) {
  const router = useRouter();
  const [searchDraft, setSearchDraft] = useState(appliedFilters.search);
  const [decision, setDecision] = useState(null);
  const [notice, setNotice] = useState(null);
  const [isNavigating, startNavigation] = useTransition();
  const [isRefreshing, startRefresh] = useTransition();
  const [optimisticEvents, applyOptimisticUpdate] = useOptimistic(
    initialEvents,
    (currentEvents, action) => {
      if (!action || typeof action !== "object") return currentEvents;
      if (action.type === "remove") {
        return currentEvents.filter(
          (event) => !sameEventId(event._id, action.id)
        );
      }
      if (action.type === "update") {
        return currentEvents
          .map((event) =>
            sameEventId(event._id, action.event._id) ? action.event : event
          )
          .filter((event) => adminEventMatchesFilters(event, appliedFilters));
      }
      return currentEvents;
    }
  );

  const hasFilters = hasActiveAdminEventFilters(appliedFilters);
  const showClear = hasFilters || searchDraft.trim() !== "";
  const noticeTone = notice
    ? NOTICE_TONES[notice.tone] || NOTICE_TONES.info
    : null;
  const isActionBusy = isRefreshing || isNavigating;
  const totalEvents = pagination.total;
  const totalLabel = `${formatCount(totalEvents)} ${
    hasFilters ? "matching" : "total"
  } ${totalEvents === 1 ? "event" : "events"}`;

  const navigateWithFilters = (updates = {}) => {
    const nextFilters = normalizeAdminEventsFilters({
      ...appliedFilters,
      search: searchDraft,
      page: 1,
      ...updates,
    });
    startNavigation(() => {
      router.push(buildAdminEventsHref(nextFilters), { scroll: false });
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
    const nextFilters = normalizeAdminEventsFilters({
      ...appliedFilters,
      search: "",
      status: "all",
      page: 1,
    });
    startNavigation(() => {
      router.push(buildAdminEventsHref(nextFilters), { scroll: false });
    });
  };

  const openDecision = (event, action) => {
    setNotice(null);
    setDecision({ event, action });
  };

  const handleModerated = (updatedEvent, message) => {
    setDecision(null);
    setNotice({
      tone: "success",
      message:
        message ||
        (updatedEvent.status === "approved"
          ? "Event approved and published."
          : "Event rejected."),
    });
    startRefresh(() => {
      applyOptimisticUpdate({ type: "update", event: updatedEvent });
      router.refresh();
    });
  };

  const handleMissing = (missingId, message) => {
    setDecision(null);
    setNotice({
      tone: "info",
      message:
        message ||
        "This event no longer exists and was removed from the queue.",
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
        aria-labelledby="admin-events-heading"
        aria-busy={isRefreshing}
        className={`overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl ${
          notice ? "mt-5" : "mt-6"
        }`}
      >
        <div className="flex flex-col gap-3 border-b border-white/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <h2
              id="admin-events-heading"
              className="text-base font-bold text-white"
            >
              Moderation Queue
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Review organizer submissions and control what appears in the
              public catalog.
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300">
            <FaCalendarAlt size={10} aria-hidden="true" />
            {totalLabel}
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          aria-label="Filter events"
          className="border-b border-white/5 p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1.7fr_1fr_1fr]">
            <div className="min-w-0 md:col-span-2 xl:col-span-1">
              <label
                htmlFor="admin-event-search"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Search events
              </label>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <FaSearch
                    size={12}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="admin-event-search"
                    type="search"
                    value={searchDraft}
                    onChange={(changeEvent) =>
                      setSearchDraft(changeEvent.target.value)
                    }
                    maxLength={100}
                    autoComplete="off"
                    placeholder="Event, organizer, category, or location"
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
                htmlFor="admin-event-status"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Status
              </label>
              <select
                id="admin-event-status"
                value={appliedFilters.status}
                onChange={handleFilterChange("status")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_EVENT_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="admin-event-sort"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Sort by
              </label>
              <select
                id="admin-event-sort"
                value={appliedFilters.sort}
                onChange={handleFilterChange("sort")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_EVENTS_SORT_OPTIONS.map((option) => (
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

        {optimisticEvents.length === 0 ? (
          <div className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
              {hasFilters ? (
                <FaSearch size={17} aria-hidden="true" />
              ) : (
                <FaCalendarAlt size={17} aria-hidden="true" />
              )}
            </div>
            <h3 className="mt-4 text-base font-bold text-white">
              {hasFilters
                ? "No events match your filters"
                : "No events to moderate"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
              {hasFilters
                ? "Try a different search, moderation status, or sort order, or clear the filters to see every event."
                : "Organizer submissions will appear here for review as they are created."}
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
                aria-label="Tixora events"
                className="w-full min-w-[1120px] border-collapse text-left"
              >
                <thead>
                  <tr className="border-b border-white/5 bg-slate-950/30">
                    {[
                      "Event",
                      "Organizer",
                      "Schedule",
                      "Price",
                      "Capacity",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 first:pl-6 last:pr-6"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {optimisticEvents.map((event) => {
                    const canApprove = canAdminApproveEvent(event);
                    const canReject = canAdminRejectEvent(event);

                    return (
                      <tr
                        key={event._id}
                        className="border-b border-white/5 align-top transition-colors last:border-b-0 hover:bg-white/[0.025]"
                      >
                        <th scope="row" className="px-5 py-4 pl-6 font-normal">
                          <p className="max-w-[260px] break-words font-bold text-white">
                            {event.title}
                          </p>
                          <p className="mt-1 flex max-w-[260px] flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                            <span className="font-semibold text-slate-300">
                              {event.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="break-words">
                              {event.location}
                            </span>
                          </p>
                        </th>
                        <td className="px-5 py-4">
                          <p className="max-w-[210px] break-words text-sm font-semibold text-slate-200">
                            {event.organizationName}
                          </p>
                          <p className="mt-1 max-w-[230px] break-all text-xs text-slate-400">
                            {event.organizationEmail || "Email unavailable"}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <time
                            dateTime={event.date}
                            className="block text-sm font-semibold text-slate-200"
                          >
                            {formatAdminEventDate(event.date)}
                          </time>
                          <p className="mt-1 text-xs text-slate-500">
                            {event.createdAt
                              ? `Submitted ${formatAdminEventDate(event.createdAt)}`
                              : "Submission date unavailable"}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-green-300">
                          {formatEventPrice(event.price)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                          {event.capacity.toLocaleString("en-US")} seats
                        </td>
                        <td className="px-5 py-4">
                          <EventStatusBadge status={event.status} />
                          {event.rejectionReason && (
                            <p
                              title={event.rejectionReason}
                              className="mt-1.5 max-w-[230px] truncate text-[11px] text-red-300/80"
                            >
                              Reason: {event.rejectionReason}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 pr-6">
                          <div className="flex flex-wrap items-center gap-2">
                            {canApprove && (
                              <button
                                type="button"
                                onClick={() => openDecision(event, "approve")}
                                disabled={isActionBusy}
                                aria-label={`Approve ${event.title}`}
                                title={`Approve ${event.title}`}
                                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-green-500/20 bg-green-500/10 px-3 text-xs font-semibold text-green-300 transition-colors hover:border-green-400/40 hover:bg-green-500/20 hover:text-green-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <FaCheckCircle
                                  size={10}
                                  aria-hidden="true"
                                />
                                Approve
                              </button>
                            )}
                            {canReject && (
                              <button
                                type="button"
                                onClick={() => openDecision(event, "reject")}
                                disabled={isActionBusy}
                                aria-label={`Reject ${event.title}`}
                                title={`Reject ${event.title}`}
                                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-red-500/20 bg-red-500/10 px-3 text-xs font-semibold text-red-300 transition-colors hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <FaTimesCircle
                                  size={10}
                                  aria-hidden="true"
                                />
                                Reject
                              </button>
                            )}
                          </div>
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
                  ariaLabel="Event moderation pagination"
                  buildHref={(page) =>
                    buildAdminEventsHref(appliedFilters, { page })
                  }
                />
              </div>
            )}
          </>
        )}
      </section>

      {decision?.action === "approve" && (
        <ApproveEventModal
          key={`approve-${decision.event._id}-${decision.event.status}`}
          event={decision.event}
          onClose={() => setDecision(null)}
          onApproved={handleModerated}
          onMissing={handleMissing}
        />
      )}

      {decision?.action === "reject" && (
        <RejectEventModal
          key={`reject-${decision.event._id}-${decision.event.status}`}
          event={decision.event}
          onClose={() => setDecision(null)}
          onRejected={handleModerated}
          onMissing={handleMissing}
        />
      )}
    </div>
  );
}

export default function AdminEventsTable({
  events = [],
  pagination,
  filters = {},
  loadError = "",
}) {
  if (loadError) {
    return <AdminEventsLoadError message={loadError} />;
  }

  const normalizedFilters = normalizeAdminEventsFilters(filters);
  const safePagination = pagination || {
    page: normalizedFilters.page,
    limit: normalizedFilters.limit,
    total: events.length,
    pages: events.length > 0 ? 1 : 0,
    hasNextPage: false,
    hasPrevPage: false,
  };

  return (
    <AdminEventsBoard
      initialEvents={events}
      pagination={safePagination}
      appliedFilters={normalizedFilters}
    />
  );
}
