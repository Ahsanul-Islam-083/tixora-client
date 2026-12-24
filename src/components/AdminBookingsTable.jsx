"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import {
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaInfoCircle,
  FaRedo,
  FaSearch,
  FaTicketAlt,
  FaTimes,
  FaTimesCircle,
} from "react-icons/fa";
import AdminCancelBookingModal from "@/components/AdminCancelBookingModal";
import Pagination from "@/components/Pagination";
import {
  ADMIN_BOOKING_STATUS_OPTIONS,
  ADMIN_BOOKINGS_SORT_OPTIONS,
  adminBookingMatchesFilters,
  buildAdminBookingsHref,
  canAdminCancelBooking,
  formatAdminBookingDate,
  formatAdminBookingStatus,
  hasActiveAdminBookingFilters,
  normalizeAdminBookingsFilters,
} from "@/utils/adminBookings";

const STATUS_TONES = {
  pending: {
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    icon: FaClock,
  },
  paid: {
    badge: "border-green-500/20 bg-green-500/10 text-green-300",
    icon: FaCheckCircle,
  },
  completed: {
    badge: "border-sky-500/20 bg-sky-500/10 text-sky-300",
    icon: FaCheckCircle,
  },
  cancelled: {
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

const PAYMENT_STATUS_LABELS = {
  paid: "Paid",
  unpaid: "Unpaid",
  pending: "Pending",
  cancelled: "Cancelled",
  failed: "Failed",
  refunded: "Refunded",
};

const inputClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/40 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/15 disabled:cursor-not-allowed disabled:opacity-60";

const currencyFormatters = new Map();

const formatCount = (value) =>
  Number.isFinite(value) ? Math.trunc(value).toLocaleString("en-US") : "0";

const sameBookingId = (left, right) =>
  String(left || "").toLowerCase() === String(right || "").toLowerCase();

const formatBookingPaymentStatus = (value) => {
  const status = typeof value === "string" ? value.trim().toLowerCase() : "";
  return PAYMENT_STATUS_LABELS[status] || "Unknown";
};

const formatBookingMoney = (amount, currency) => {
  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) return "$0.00";

  const code =
    typeof currency === "string" && /^[a-z]{3}$/i.test(currency.trim())
      ? currency.trim().toUpperCase()
      : "USD";

  try {
    if (!currencyFormatters.has(code)) {
      currencyFormatters.set(
        code,
        new Intl.NumberFormat("en-US", { style: "currency", currency: code })
      );
    }
    return currencyFormatters.get(code).format(value);
  } catch {
    return `${code} ${value.toFixed(2)}`;
  }
};

function AdminBookingsLoadError({ message }) {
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
          Bookings unavailable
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

function BookingStatusBadge({ status }) {
  const key = typeof status === "string" && STATUS_TONES[status] ? status : "pending";
  const tone = STATUS_TONES[key];
  const Icon = tone.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tone.badge}`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatAdminBookingStatus(status)}
    </span>
  );
}

function AdminBookingsBoard({
  initialBookings,
  pagination,
  appliedFilters,
}) {
  const router = useRouter();
  const [searchDraft, setSearchDraft] = useState(appliedFilters.search);
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [notice, setNotice] = useState(null);
  const [isNavigating, startNavigation] = useTransition();
  const [isRefreshing, startRefresh] = useTransition();
  const [optimisticBookings, applyOptimisticUpdate] = useOptimistic(
    initialBookings,
    (currentBookings, action) => {
      if (!action || typeof action !== "object") return currentBookings;
      if (action.type === "remove") {
        return currentBookings.filter(
          (booking) => !sameBookingId(booking._id, action.id)
        );
      }
      if (action.type === "update") {
        return currentBookings
          .map((booking) =>
            sameBookingId(booking._id, action.booking._id)
              ? action.booking
              : booking
          )
          .filter((booking) =>
            adminBookingMatchesFilters(booking, appliedFilters)
          );
      }
      return currentBookings;
    }
  );

  const hasFilters = hasActiveAdminBookingFilters(appliedFilters);
  const showClear = hasFilters || searchDraft.trim() !== "";
  const noticeTone = notice
    ? NOTICE_TONES[notice.tone] || NOTICE_TONES.info
    : null;
  const isActionBusy = isRefreshing || isNavigating;
  const totalBookings = pagination.total;
  const totalLabel = `${formatCount(totalBookings)} ${
    hasFilters ? "matching" : "total"
  } ${totalBookings === 1 ? "booking" : "bookings"}`;

  const navigateWithFilters = (updates = {}) => {
    const nextFilters = normalizeAdminBookingsFilters({
      ...appliedFilters,
      search: searchDraft,
      page: 1,
      ...updates,
    });
    startNavigation(() => {
      router.push(buildAdminBookingsHref(nextFilters), { scroll: false });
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
    const nextFilters = normalizeAdminBookingsFilters({
      ...appliedFilters,
      search: "",
      status: "all",
      page: 1,
    });
    startNavigation(() => {
      router.push(buildAdminBookingsHref(nextFilters), { scroll: false });
    });
  };

  const openCancelDialog = (booking) => {
    setNotice(null);
    setCancellingBooking(booking);
  };

  const handleCancelled = (updatedBooking, message) => {
    setCancellingBooking(null);
    setNotice({
      tone: "success",
      message:
        message || "Booking cancelled and seats released by admin.",
    });
    startRefresh(() => {
      applyOptimisticUpdate({ type: "update", booking: updatedBooking });
      router.refresh();
    });
  };

  const handleMissing = (missingId, message) => {
    setCancellingBooking(null);
    setNotice({
      tone: "info",
      message:
        message ||
        "This booking no longer exists and was removed from the list.",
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
        aria-labelledby="admin-bookings-heading"
        aria-busy={isRefreshing}
        className={`overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl ${
          notice ? "mt-5" : "mt-6"
        }`}
      >
        <div className="flex flex-col gap-3 border-b border-white/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <h2
              id="admin-bookings-heading"
              className="text-base font-bold text-white"
            >
              Booking Management
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Review attendee reservations and cancel pending or paid bookings
              when needed. Cancellations release seats immediately.
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300">
            <FaTicketAlt size={10} aria-hidden="true" />
            {totalLabel}
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          aria-label="Filter bookings"
          className="border-b border-white/5 p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1.8fr_1fr_1fr]">
            <div className="min-w-0 md:col-span-2 xl:col-span-1">
              <label
                htmlFor="admin-booking-search"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Search bookings
              </label>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <FaSearch
                    size={12}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="admin-booking-search"
                    type="search"
                    value={searchDraft}
                    onChange={(changeEvent) =>
                      setSearchDraft(changeEvent.target.value)
                    }
                    maxLength={100}
                    autoComplete="off"
                    placeholder="Attendee, email, event, or organizer"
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
                htmlFor="admin-booking-status"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Booking status
              </label>
              <select
                id="admin-booking-status"
                value={appliedFilters.status}
                onChange={handleFilterChange("status")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_BOOKING_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="admin-booking-sort"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Sort by
              </label>
              <select
                id="admin-booking-sort"
                value={appliedFilters.sort}
                onChange={handleFilterChange("sort")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_BOOKINGS_SORT_OPTIONS.map((option) => (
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

        {optimisticBookings.length === 0 ? (
          <div className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
              {hasFilters ? (
                <FaSearch size={17} aria-hidden="true" />
              ) : (
                <FaTicketAlt size={17} aria-hidden="true" />
              )}
            </div>
            <h3 className="mt-4 text-base font-bold text-white">
              {hasFilters
                ? "No bookings match your filters"
                : "No bookings yet"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
              {hasFilters
                ? "Try a different search or booking status, or clear the filters to see every reservation."
                : "Attendee reservations will appear here as tickets are booked."}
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
                aria-label="Tixora bookings"
                className="w-full min-w-[1160px] border-collapse text-left"
              >
                <thead>
                  <tr className="border-b border-white/5 bg-slate-950/30">
                    {[
                      "Attendee",
                      "Event",
                      "Tickets",
                      "Total",
                      "Status",
                      "Booked",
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
                  {optimisticBookings.map((booking) => {
                    const cancellable = canAdminCancelBooking(booking);
                    const eventMeta = [
                      booking.eventDate
                        ? formatAdminBookingDate(booking.eventDate)
                        : "",
                      booking.eventLocation,
                    ]
                      .filter(Boolean)
                      .join(" · ");

                    return (
                      <tr
                        key={booking._id}
                        className="border-b border-white/5 align-top transition-colors last:border-b-0 hover:bg-white/[0.025]"
                      >
                        <th scope="row" className="px-5 py-4 pl-6 font-normal">
                          <p className="max-w-[200px] break-words text-sm font-semibold text-slate-200">
                            {booking.attendeeName}
                          </p>
                          <p className="mt-1 max-w-[230px] break-all text-xs text-slate-400">
                            {booking.attendeeEmail}
                          </p>
                        </th>
                        <td className="px-5 py-4">
                          <p className="max-w-[240px] break-words text-sm font-semibold text-slate-200">
                            {booking.eventTitle}
                          </p>
                          <p className="mt-1 max-w-[240px] break-words text-xs text-slate-400">
                            {eventMeta || "Event details unavailable"}
                          </p>
                          {booking.organizationEmail && (
                            <p className="mt-1 max-w-[240px] break-all text-[11px] text-slate-500">
                              {booking.organizationEmail}
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <p className="text-sm font-semibold text-slate-200">
                            {booking.quantity}{" "}
                            {booking.quantity === 1 ? "ticket" : "tickets"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {formatBookingMoney(
                              booking.unitPrice,
                              booking.currency
                            )}{" "}
                            each
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="whitespace-nowrap text-sm font-bold text-green-300">
                            {formatBookingMoney(
                              booking.amount,
                              booking.currency
                            )}
                          </p>
                          {booking.transactionId && (
                            <p
                              title={booking.transactionId}
                              className="mt-1 max-w-[170px] truncate font-mono text-[10px] text-slate-500"
                            >
                              {booking.transactionId}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <BookingStatusBadge status={booking.status} />
                          <p className="mt-1.5 text-[11px] text-slate-400">
                            Payment:{" "}
                            {formatBookingPaymentStatus(booking.paymentStatus)}
                          </p>
                          {booking.cancellationReason && (
                            <p
                              title={booking.cancellationReason}
                              className="mt-1 max-w-[210px] truncate text-[11px] text-red-300/80"
                            >
                              Reason: {booking.cancellationReason}
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <time
                            dateTime={booking.createdAt}
                            className="block text-sm font-semibold text-slate-200"
                          >
                            {formatAdminBookingDate(booking.createdAt)}
                          </time>
                        </td>
                        <td className="px-5 py-4 pr-6">
                          {cancellable ? (
                            <button
                              type="button"
                              onClick={() => openCancelDialog(booking)}
                              disabled={isActionBusy}
                              aria-label={`Cancel booking for ${booking.attendeeName}`}
                              title={`Cancel booking for ${booking.attendeeName}`}
                              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-red-500/20 bg-red-500/10 px-3 text-xs font-semibold text-red-300 transition-colors hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <FaTimesCircle size={10} aria-hidden="true" />
                              Cancel Booking
                            </button>
                          ) : (
                            <span className="text-xs text-slate-500">
                              Not cancellable
                            </span>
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
                  ariaLabel="Booking list pagination"
                  buildHref={(page) =>
                    buildAdminBookingsHref(appliedFilters, { page })
                  }
                />
              </div>
            )}
          </>
        )}
      </section>

      {cancellingBooking && (
        <AdminCancelBookingModal
          key={`cancel-${cancellingBooking._id}-${cancellingBooking.status}`}
          booking={cancellingBooking}
          onClose={() => setCancellingBooking(null)}
          onCancelled={handleCancelled}
          onMissing={handleMissing}
        />
      )}
    </div>
  );
}

export default function AdminBookingsTable({
  bookings = [],
  pagination,
  filters = {},
  loadError = "",
}) {
  if (loadError) {
    return <AdminBookingsLoadError message={loadError} />;
  }

  const normalizedFilters = normalizeAdminBookingsFilters(filters);
  const safePagination = pagination || {
    page: normalizedFilters.page,
    limit: normalizedFilters.limit,
    total: bookings.length,
    pages: bookings.length > 0 ? 1 : 0,
    hasNextPage: false,
    hasPrevPage: false,
  };

  return (
    <AdminBookingsBoard
      initialBookings={bookings}
      pagination={safePagination}
      appliedFilters={normalizedFilters}
    />
  );
}
