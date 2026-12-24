"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaCalendarCheck,
  FaDollarSign,
  FaExclamationTriangle,
  FaHistory,
  FaMapMarkerAlt,
  FaRedo,
  FaSearch,
  FaTicketAlt,
} from "react-icons/fa";
import AttendeeBookingStatusBadge from "@/components/AttendeeBookingStatusBadge";
import {
  formatAttendeeCount,
  formatAttendeeCurrency,
} from "@/utils/attendeeStats";
import { formatEventDate } from "@/utils/eventDisplay";

const CARD_TONES = {
  pink: {
    icon: "border-pink-500/20 bg-pink-500/10 text-pink-300",
    value: "text-pink-300",
  },
  indigo: {
    icon: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
    value: "text-indigo-300",
  },
  green: {
    icon: "border-green-500/20 bg-green-500/10 text-green-300",
    value: "text-green-300",
  },
  amber: {
    icon: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    value: "text-amber-300",
  },
};

const QUICK_ACTIONS = [
  {
    href: "/events",
    label: "Browse Events",
    description: "Discover upcoming events and reserve your seats.",
    icon: FaSearch,
    iconClass: "border-pink-500/20 bg-pink-500/10 text-pink-300",
  },
  {
    href: "/dashboard/attendee/tickets",
    label: "My Tickets",
    description: "Review upcoming tickets, past bookings, and cancellations.",
    icon: FaTicketAlt,
    iconClass: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
  },
  {
    href: "/dashboard/attendee/payments",
    label: "Payment History",
    description: "Check receipts, transaction IDs, and payment statuses.",
    icon: FaHistory,
    iconClass: "border-green-500/20 bg-green-500/10 text-green-300",
  },
];

function pluralize(count, singular, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

function OverviewLoadError({ message }) {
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
          Overview unavailable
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

function UpcomingLoadError({ message }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div
      role="alert"
      className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
          <FaExclamationTriangle size={15} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-white">
            Upcoming tickets unavailable
          </h3>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-400">
            {message}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            disabled={isPending}
            className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaRedo
              size={10}
              aria-hidden="true"
              className={isPending ? "animate-spin" : ""}
            />
            {isPending ? "Refreshing..." : "Try Again"}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p
            className={`break-words text-3xl font-extrabold tracking-tight ${tone.value}`}
          >
            {value}
          </p>
        </div>
        <span
          aria-hidden="true"
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${tone.icon}`}
        >
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-slate-400">{hint}</p>
    </article>
  );
}

function UpcomingBookingCard({ booking }) {
  const ticketLabel = `${formatAttendeeCount(booking.quantity)} ${pluralize(
    booking.quantity,
    "ticket"
  )}`;

  return (
    <article className="flex h-full flex-col rounded-xl border border-white/10 bg-white/[0.025] p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          <FaCalendarAlt size={10} aria-hidden="true" className="text-pink-300" />
          <time dateTime={booking.eventDate || undefined}>
            {formatEventDate(booking.eventDate)}
          </time>
        </span>
        <AttendeeBookingStatusBadge status={booking.status} />
      </div>

      <h3 className="mt-3 break-words text-sm font-bold leading-snug text-white">
        {booking.eventTitle}
      </h3>
      {booking.organizationName && (
        <p className="mt-1 break-words text-xs text-slate-400">
          {booking.organizationName}
        </p>
      )}

      <div className="mt-3 space-y-1.5 text-xs text-slate-400">
        {booking.eventLocation && (
          <p className="flex items-start gap-1.5">
            <FaMapMarkerAlt
              size={11}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-slate-500"
            />
            <span className="min-w-0 break-words">{booking.eventLocation}</span>
          </p>
        )}
        <p className="flex items-center gap-1.5">
          <FaTicketAlt
            size={10}
            aria-hidden="true"
            className="shrink-0 text-slate-500"
          />
          <span>{ticketLabel}</span>
        </p>
      </div>

      <div aria-hidden="true" className="flex-1" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3.5">
        <span className="text-xs font-semibold text-slate-200">
          {formatAttendeeCurrency(booking.amount)}
        </span>
        <Link
          href={`/dashboard/attendee/tickets#booking-${booking._id}`}
          className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-pink-300 transition-colors hover:text-pink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
        >
          View Booking
          <FaArrowRight size={9} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function OverviewContent({ stats, upcomingBookings, bookingsError }) {
  const primaryCards = [
    {
      label: "Total Spent",
      value: formatAttendeeCurrency(stats.totalSpent),
      hint: `${formatAttendeeCount(stats.paidBookings)} paid ${pluralize(
        stats.paidBookings,
        "booking"
      )} · ${formatAttendeeCount(stats.completedBookings)} completed`,
      icon: FaDollarSign,
      tone: CARD_TONES.pink,
    },
    {
      label: "Tickets Booked",
      value: formatAttendeeCount(stats.ticketsBooked),
      hint: "Seats reserved across paid and completed bookings.",
      icon: FaTicketAlt,
      tone: CARD_TONES.indigo,
    },
    {
      label: "Upcoming Events",
      value: formatAttendeeCount(stats.upcomingBookings),
      hint: "Paid or completed events still ahead on the calendar.",
      icon: FaCalendarCheck,
      tone: CARD_TONES.green,
    },
    {
      label: "Total Bookings",
      value: formatAttendeeCount(stats.totalBookings),
      hint: `${formatAttendeeCount(stats.pendingBookings)} pending · ${formatAttendeeCount(
        stats.cancelledBookings
      )} cancelled`,
      icon: FaCalendarAlt,
      tone: CARD_TONES.amber,
    },
  ];

  return (
    <div className="mt-6 space-y-6">
      <section aria-label="Attendee statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {primaryCards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="upcoming-tickets-heading"
        className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="upcoming-tickets-heading"
              className="text-base font-bold text-white"
            >
              Upcoming Tickets
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Your nearest confirmed plans, sorted by event date.
            </p>
          </div>
          <Link
            href="/dashboard/attendee/tickets"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg text-xs font-semibold text-pink-300 transition-colors hover:text-pink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
          >
            All Tickets
            <FaArrowRight size={9} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4">
          {bookingsError ? (
            <UpcomingLoadError message={bookingsError} />
          ) : upcomingBookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.015] p-6 text-center sm:p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-500/20 bg-pink-500/10 text-pink-300">
                <FaTicketAlt size={17} aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-white">
                No upcoming tickets
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-400">
                When you book seats for an upcoming event, your next plans will
                appear here with dates and ticket details.
              </p>
              <Link
                href="/events"
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-pink-500/20 bg-pink-500/10 px-4 text-xs font-semibold text-pink-200 transition-colors hover:border-pink-400/40 hover:bg-pink-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
              >
                <FaSearch size={10} aria-hidden="true" />
                Browse Events
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {upcomingBookings.map((booking) => (
                <UpcomingBookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="quick-actions-heading"
        className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6"
      >
        <h2
          id="quick-actions-heading"
          className="text-base font-bold text-white"
        >
          Quick Actions
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {QUICK_ACTIONS.map(
            ({ href, label, description, icon: Icon, iconClass }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.025] p-4 transition-colors hover:border-pink-500/30 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconClass}`}
                >
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-bold text-white transition-colors group-hover:text-pink-200">
                    {label}
                    <FaArrowRight
                      size={9}
                      aria-hidden="true"
                      className="text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-pink-300"
                    />
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-400">
                    {description}
                  </span>
                </span>
              </Link>
            )
          )}
        </div>
      </section>
    </div>
  );
}

export default function AttendeeOverviewItems({
  stats = null,
  upcomingBookings = [],
  statsError = "",
  bookingsError = "",
}) {
  if (statsError) {
    return <OverviewLoadError message={statsError} />;
  }

  if (!stats) {
    return (
      <OverviewLoadError message="We couldn't load your dashboard stats right now. Please try again." />
    );
  }

  return (
    <OverviewContent
      stats={stats}
      upcomingBookings={upcomingBookings}
      bookingsError={bookingsError}
    />
  );
}
