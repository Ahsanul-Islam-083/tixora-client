"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaRedo,
  FaSearch,
  FaTicketAlt,
  FaTimes,
  FaTimesCircle,
} from "react-icons/fa";
import AttendeeBookingStatusBadge from "@/components/AttendeeBookingStatusBadge";
import CancelBookingModal from "@/components/CancelBookingModal";
import {
  filterAttendeeBookings,
  getAttendeeBookingEventHref,
  getAttendeeBookingSummary,
  isAttendeeBookingCancellable,
} from "@/utils/attendeeBookings";
import { formatAttendeeCurrency } from "@/utils/attendeeStats";
import { formatEventDate } from "@/utils/eventDisplay";

const NOTICE_TONES = {
  success: {
    wrapper: "border-green-500/20 bg-green-500/[0.06] text-green-100",
    icon: "text-green-400",
    Icon: FaCheckCircle,
  },
  info: {
    wrapper: "border-indigo-500/20 bg-indigo-500/[0.06] text-indigo-100",
    icon: "text-indigo-300",
    Icon: FaTicketAlt,
  },
};

const STATUS_FILTERS = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const sameBookingId = (left, right) =>
  String(left || "").toLowerCase() === String(right || "").toLowerCase();

const inputClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/40 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/15";

function TicketsLoadError({ message }) {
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
        <h2 className="mt-4 text-xl font-bold text-white">Tickets unavailable</h2>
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

function TicketsBoard({ initialBookings }) {
  const [bookings, setBookings] = useState(() => initialBookings);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [notice, setNotice] = useState(null);

  const summary = getAttendeeBookingSummary(bookings);
  const filteredBookings = filterAttendeeBookings(bookings, {
    query,
    status: statusFilter,
  });
  const hasFilters = query.trim() !== "" || statusFilter !== "all";
  const summaryChips = [
    {
      key: "total",
      label: "Total",
      value: summary.total,
      className: "border-white/10 bg-white/[0.04] text-slate-200",
    },
    {
      key: "tickets",
      label: "Tickets",
      value: summary.ticketsBooked,
      className: "border-pink-500/20 bg-pink-500/10 text-pink-300",
    },
    {
      key: "pending",
      label: "Pending",
      value: summary.pending,
      icon: FaClock,
      className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },
    {
      key: "paid",
      label: "Paid",
      value: summary.paid,
      icon: FaTicketAlt,
      className: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
    },
    {
      key: "completed",
      label: "Completed",
      value: summary.completed,
      icon: FaCheckCircle,
      className: "border-green-500/20 bg-green-500/10 text-green-300",
    },
    {
      key: "cancelled",
      label: "Cancelled",
      value: summary.cancelled,
      icon: FaTimesCircle,
      className: "border-red-500/20 bg-red-500/10 text-red-300",
    },
  ];
  const noticeTone = notice
    ? NOTICE_TONES[notice.tone] || NOTICE_TONES.info
    : null;

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
  };

  const handleCancelled = (updatedBooking, message) => {
    setBookings((current) =>
      current.map((booking) =>
        sameBookingId(booking._id, updatedBooking._id)
          ? updatedBooking
          : booking
      )
    );
    setCancellingBooking(null);
    setNotice({
      tone: "success",
      message: message || "Booking cancelled and seats released.",
    });
  };

  const handleMissing = (missingId, message) => {
    setBookings((current) =>
      current.filter((booking) => !sameBookingId(booking._id, missingId))
    );
    setCancellingBooking(null);
    setNotice({
      tone: "info",
      message:
        message ||
        "This booking no longer exists and was removed from your list.",
    });
  };

  return (
    <div>
      <div
        role="group"
        aria-label="Ticket summary"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        {summaryChips.map(({ key, label, value, icon: Icon, className }) => (
          <span
            key={key}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${className}`}
          >
            {Icon && <Icon size={10} aria-hidden="true" />}
            {label} {value.toLocaleString("en-US")}
          </span>
        ))}
      </div>

      {notice && noticeTone && (
        <div
          role="status"
          className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm leading-relaxed ${noticeTone.wrapper}`}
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

      {bookings.length === 0 ? (
        <section
          aria-labelledby="empty-tickets-heading"
          className="mt-5 rounded-2xl border border-white/10 bg-slate-900/40 p-8 text-center shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-12"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-500/15 to-indigo-500/15 text-pink-300">
            <FaTicketAlt size={24} aria-hidden="true" />
          </div>
          <h2
            id="empty-tickets-heading"
            className="mt-5 text-xl font-bold text-white"
          >
            No tickets booked yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            When you book seats for an event, your tickets will appear here with
            dates, seats, payment details, and cancellation controls.
          </p>
          <Link
            href="/events"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
          >
            <FaSearch size={11} aria-hidden="true" />
            Browse Events
          </Link>
        </section>
      ) : (
        <section
          aria-labelledby="event-tickets-heading"
          className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4 sm:px-6">
            <h2
              id="event-tickets-heading"
              className="text-base font-bold text-white"
            >
              My Bookings
            </h2>
            <span className="shrink-0 text-xs font-medium text-slate-500">
              {hasFilters
                ? `${filteredBookings.length} of ${bookings.length}`
                : `${bookings.length} ${bookings.length === 1 ? "booking" : "bookings"}`}
            </span>
          </div>

          <div className="border-b border-white/5 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="ticket-search"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Search tickets
                </label>
                <div className="relative">
                  <FaSearch
                    size={12}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="ticket-search"
                    type="search"
                    value={query}
                    onChange={(changeEvent) => setQuery(changeEvent.target.value)}
                    maxLength={100}
                    autoComplete="off"
                    placeholder="Search event, venue, or transaction"
                    className={`${inputClassName} pl-10`}
                  />
                </div>
              </div>
              <div className="w-full sm:w-52">
                <label
                  htmlFor="ticket-status-filter"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Status
                </label>
                <select
                  id="ticket-status-filter"
                  value={statusFilter}
                  onChange={(changeEvent) =>
                    setStatusFilter(changeEvent.target.value)
                  }
                  className={inputClassName}
                >
                  {STATUS_FILTERS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="p-8 text-center sm:p-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
                <FaSearch size={17} aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">
                No tickets match your filters
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
                Try a different search term or status filter to find the booking
                you need.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table
                aria-label="My booked tickets"
                className="w-full min-w-[1120px] border-collapse text-left"
              >
                <thead>
                  <tr className="border-b border-white/5 bg-slate-950/30">
                    {[
                      "Event",
                      "Tickets",
                      "Total",
                      "Booked",
                      "Transaction",
                      "Status",
                      "Action",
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
                  {filteredBookings.map((booking) => {
                    const eventHref = getAttendeeBookingEventHref(booking);
                    const cancellable = isAttendeeBookingCancellable(
                      booking.status
                    );

                    return (
                      <tr
                        key={booking._id}
                        id={`booking-${booking._id}`}
                        className="scroll-mt-24 border-b border-white/5 align-top transition-colors last:border-b-0 hover:bg-white/[0.025]"
                      >
                        <th scope="row" className="px-5 py-4 pl-6 font-normal">
                          {eventHref ? (
                            <Link
                              href={eventHref}
                              className="block max-w-[260px] break-words font-semibold text-slate-100 transition-colors hover:text-pink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
                            >
                              {booking.eventTitle}
                            </Link>
                          ) : (
                            <p className="max-w-[260px] break-words font-semibold text-slate-100">
                              {booking.eventTitle}
                            </p>
                          )}
                          {booking.organizationName && (
                            <p className="mt-0.5 max-w-[260px] break-words text-xs text-slate-500">
                              {booking.organizationName}
                            </p>
                          )}
                          <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-400">
                            <FaCalendarAlt
                              size={10}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0"
                            />
                            <time dateTime={booking.eventDate || undefined}>
                              {formatEventDate(booking.eventDate)}
                            </time>
                          </p>
                          {booking.eventLocation && (
                            <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-500">
                              <FaMapMarkerAlt
                                size={10}
                                aria-hidden="true"
                                className="mt-0.5 shrink-0"
                              />
                              <span className="max-w-[240px] break-words">
                                {booking.eventLocation}
                              </span>
                            </p>
                          )}
                        </th>
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                          {booking.quantity}{" "}
                          {booking.quantity === 1 ? "ticket" : "tickets"}
                          {booking.quantity > 1 && (
                            <p className="mt-0.5 text-xs text-slate-500">
                              {formatAttendeeCurrency(booking.unitPrice)} each
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-pink-300">
                          {formatAttendeeCurrency(booking.amount)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                          <time dateTime={booking.createdAt}>
                            {formatEventDate(booking.createdAt)}
                          </time>
                        </td>
                        <td className="px-5 py-4">
                          {booking.transactionId ? (
                            <span className="block max-w-[180px] break-all font-mono text-xs text-slate-300">
                              {booking.transactionId}
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-slate-500">
                              Not available
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <AttendeeBookingStatusBadge status={booking.status} />
                          <span className="mt-1.5 block max-w-[180px] break-words text-[10px] font-medium text-slate-500">
                            Payment: {booking.paymentStatus}
                          </span>
                          {booking.status === "cancelled" &&
                            (booking.cancellationReason ||
                              booking.cancelledAt) && (
                              <p className="mt-1.5 max-w-[220px] break-words text-[11px] leading-relaxed text-slate-500">
                                {booking.cancellationReason
                                  ? `Reason: ${booking.cancellationReason}`
                                  : `Cancelled ${formatEventDate(booking.cancelledAt)}`}
                              </p>
                            )}
                        </td>
                        <td className="px-5 py-4 pr-6">
                          {cancellable ? (
                            <button
                              type="button"
                              onClick={() => {
                                setNotice(null);
                                setCancellingBooking(booking);
                              }}
                              title={`Cancel booking for ${booking.eventTitle}`}
                              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-red-500/20 bg-red-500/10 px-3 text-xs font-semibold text-red-300 transition-colors hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                            >
                              <FaTimesCircle size={10} aria-hidden="true" />
                              Cancel Booking
                            </button>
                          ) : (
                            <span className="text-xs font-medium text-slate-500">
                              No action needed
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {cancellingBooking && (
        <CancelBookingModal
          key={`cancel-${cancellingBooking._id}`}
          booking={cancellingBooking}
          onClose={() => setCancellingBooking(null)}
          onCancelled={handleCancelled}
          onMissing={handleMissing}
        />
      )}
    </div>
  );
}

export default function TicketsTable({ bookings = [], loadError = "" }) {
  if (loadError) {
    return <TicketsLoadError message={loadError} />;
  }

  return <TicketsBoard initialBookings={bookings} />;
}
