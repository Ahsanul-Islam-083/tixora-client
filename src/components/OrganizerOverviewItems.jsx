"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaCalendarCheck,
  FaCheckCircle,
  FaClock,
  FaCrown,
  FaDollarSign,
  FaExclamationTriangle,
  FaListAlt,
  FaPlus,
  FaRedo,
  FaTicketAlt,
  FaUsers,
} from "react-icons/fa";
import UpgradePremiumButton from "@/components/UpgradePremiumButton";
import { formatOrganizerRevenue } from "@/utils/organizerStats";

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

const ACTIVITY_CARDS = [
  {
    key: "upcomingEvents",
    label: "Upcoming Approved Events",
    description: "Approved events still ahead on the calendar.",
    icon: FaCalendarCheck,
    tone: CARD_TONES.indigo,
  },
  {
    key: "pendingEvents",
    label: "Events Awaiting Review",
    description: "Submitted events waiting for admin approval.",
    icon: FaClock,
    tone: CARD_TONES.amber,
  },
  {
    key: "pendingBookings",
    label: "Pending Booking Holds",
    description: "Unpaid holds that may expire automatically.",
    icon: FaTicketAlt,
    tone: CARD_TONES.pink,
  },
];

const QUICK_ACTIONS = [
  {
    href: "/dashboard/organizer/add-event",
    label: "Add Event",
    description: "Create and submit a new event for review.",
    icon: FaPlus,
    iconClass: "border-pink-500/20 bg-pink-500/10 text-pink-300",
  },
  {
    href: "/dashboard/organizer/manage-events",
    label: "Manage Events",
    description: "Track approvals, edit listings, and remove events.",
    icon: FaListAlt,
    iconClass: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
  },
  {
    href: "/dashboard/organizer/attendees",
    label: "View Attendees",
    description: "Review bookings and complete paid reservations.",
    icon: FaUsers,
    iconClass: "border-green-500/20 bg-green-500/10 text-green-300",
  },
];

const formatCount = (value) =>
  Number.isFinite(value) ? Math.trunc(value).toLocaleString("en-US") : "0";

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

function OverviewContent({ stats }) {
  const paidBookingCount = stats.paidBookings;
  const primaryCards = [
    {
      label: "Total Hosted Events",
      value: formatCount(stats.totalEvents),
      hint: `${formatCount(stats.approvedEvents)} approved · ${formatCount(stats.pendingEvents)} pending · ${formatCount(stats.rejectedEvents)} rejected`,
      icon: FaCalendarAlt,
      tone: CARD_TONES.pink,
    },
    {
      label: "Tickets Sold",
      value: formatCount(stats.ticketsSold),
      hint: `${formatCount(paidBookingCount)} paid ${pluralize(paidBookingCount, "booking")}`,
      icon: FaTicketAlt,
      tone: CARD_TONES.indigo,
    },
    {
      label: "Total Revenue",
      value: formatOrganizerRevenue(stats.totalRevenue),
      hint: "Paid and completed ticket sales.",
      icon: FaDollarSign,
      tone: CARD_TONES.green,
    },
    {
      label: "Unique Attendees",
      value: formatCount(stats.uniqueAttendees),
      hint: "Attendees with paid or completed bookings.",
      icon: FaUsers,
      tone: CARD_TONES.amber,
    },
  ];
  const usedFreeEvents = stats.isPremium
    ? null
    : Math.max(0, stats.freeEventLimit - stats.freeEventsRemaining);

  return (
    <div className="mt-6 space-y-6">
      <section aria-label="Organizer statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {primaryCards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
      </section>

      <section aria-label="Organizer activity">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ACTIVITY_CARDS.map(({ key, label, description, icon: Icon, tone }) => (
            <div
              key={key}
              className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-slate-900/30 p-4 backdrop-blur-xl"
            >
              <span
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${tone.icon}`}
              >
                <Icon size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-2xl font-extrabold text-white">
                  {formatCount(stats[key])}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-200">
                  {label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {!stats.isPremium ? (
        <section
          aria-labelledby="premium-upgrade-heading"
          className="relative overflow-hidden rounded-2xl border border-yellow-500/20 bg-gradient-to-r from-yellow-500/[0.07] via-amber-600/[0.05] to-transparent p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-yellow-300">
                  Free Plan
                </span>
                <span className="text-xs font-medium text-amber-200/80">
                  {formatCount(stats.freeEventsRemaining)} of{" "}
                  {formatCount(stats.freeEventLimit)} event slots remaining
                </span>
              </div>
              <h2
                id="premium-upgrade-heading"
                className="flex items-center gap-2 text-xl font-bold text-white"
              >
                <FaCrown
                  className="shrink-0 text-yellow-400"
                  size={18}
                  aria-hidden="true"
                />
                Unlock Unlimited Event Creation
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-400">
                {stats.freeEventsRemaining > 0 ? (
                  <>
                    You have used{" "}
                    <strong className="font-semibold text-amber-100">
                      {formatCount(usedFreeEvents)} of{" "}
                      {formatCount(stats.freeEventLimit)}
                    </strong>{" "}
                    free event slots. Upgrade to{" "}
                    <strong className="font-semibold text-amber-100">
                      Tixora Premium
                    </strong>{" "}
                    for <strong className="font-semibold text-amber-100">$49.00</strong>{" "}
                    to host unlimited events.
                  </>
                ) : (
                  <>
                    You have used all{" "}
                    <strong className="font-semibold text-amber-100">
                      {formatCount(stats.freeEventLimit)}
                    </strong>{" "}
                    free event slots. Upgrade to{" "}
                    <strong className="font-semibold text-amber-100">
                      Tixora Premium
                    </strong>{" "}
                    for <strong className="font-semibold text-amber-100">$49.00</strong>{" "}
                    to keep hosting events.
                  </>
                )}
              </p>
            </div>
            <UpgradePremiumButton />
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="premium-active-heading"
          className="rounded-2xl border border-green-500/20 bg-gradient-to-r from-green-500/[0.07] via-emerald-500/[0.04] to-transparent p-6 sm:p-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-green-500/20 bg-green-500/10 text-green-300">
              <FaCrown size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="premium-active-heading"
                  className="text-xl font-bold text-white"
                >
                  Tixora Premium is active
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/20 bg-green-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-green-300">
                  <FaCheckCircle size={9} aria-hidden="true" />
                  Unlimited Events
                </span>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                Your 3-event limit has been removed. Keep creating events and
                tracking ticket sales, attendees, and revenue from this
                dashboard.
              </p>
            </div>
          </div>
        </section>
      )}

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

export default function OrganizerOverviewItems({
  stats = null,
  loadError = "",
}) {
  if (loadError) {
    return <OverviewLoadError message={loadError} />;
  }

  if (!stats) {
    return (
      <OverviewLoadError message="We couldn't load your dashboard stats right now. Please try again." />
    );
  }

  return <OverviewContent stats={stats} />;
}
