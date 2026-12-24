"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  FaArrowRight,
  FaBan,
  FaBuilding,
  FaCalendarAlt,
  FaClock,
  FaCreditCard,
  FaCrown,
  FaDollarSign,
  FaExclamationTriangle,
  FaRedo,
  FaTicketAlt,
  FaUsers,
  FaUserShield,
} from "react-icons/fa";
import {
  formatAdminCount,
  formatAdminCurrency,
} from "@/utils/adminStats";

const CARD_TONES = {
  amber: {
    icon: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    value: "text-amber-300",
  },
  indigo: {
    icon: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
    value: "text-indigo-300",
  },
  pink: {
    icon: "border-pink-500/20 bg-pink-500/10 text-pink-300",
    value: "text-pink-300",
  },
  green: {
    icon: "border-green-500/20 bg-green-500/10 text-green-300",
    value: "text-green-300",
  },
};

const QUICK_ACTIONS = [
  {
    href: "/dashboard/admin/users",
    label: "Manage Users",
    description:
      "Search accounts, update roles, and block or unblock access.",
    icon: FaUserShield,
    iconClass: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  },
  {
    href: "/dashboard/admin/events",
    label: "Approve Events",
    description:
      "Review organizer submissions and moderate event listings.",
    icon: FaCalendarAlt,
    iconClass: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
  },
  {
    href: "/dashboard/admin/payments",
    label: "Review Payments",
    description:
      "Audit ticket and premium transactions across the platform.",
    icon: FaCreditCard,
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

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <article className="min-w-0 rounded-2xl border border-white/10 bg-slate-900/40 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 break-words text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <span
          aria-hidden="true"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${tone.icon}`}
        >
          <Icon size={18} />
        </span>
      </div>
      <p
        className={`mt-3 break-words text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl ${tone.value}`}
      >
        {value}
      </p>
      <p className="mt-3 text-xs leading-relaxed text-slate-400">{hint}</p>
    </article>
  );
}

function MetricTile({
  label,
  value,
  icon: Icon,
  valueClass = "text-white",
  iconClass = "border-white/10 bg-white/[0.04] text-slate-300",
}) {
  return (
    <article className="min-w-0 rounded-xl border border-white/10 bg-slate-950/30 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 break-words text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <span
          aria-hidden="true"
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconClass}`}
        >
          <Icon size={12} />
        </span>
      </div>
      <p
        className={`mt-2 break-words text-lg font-extrabold tracking-tight tabular-nums sm:text-2xl ${valueClass}`}
      >
        {value}
      </p>
    </article>
  );
}

function OverviewContent({ stats }) {
  const primaryCards = [
    {
      key: "totalUsers",
      label: "Total Users",
      value: formatAdminCount(stats.totalUsers),
      hint: `${formatAdminCount(stats.attendees)} attendees · ${formatAdminCount(stats.organizers)} organizers · ${formatAdminCount(stats.admins)} admins`,
      icon: FaUsers,
      tone: CARD_TONES.amber,
    },
    {
      key: "totalEvents",
      label: "Total Events",
      value: formatAdminCount(stats.totalEvents),
      hint: `${formatAdminCount(stats.approvedEvents)} approved · ${formatAdminCount(stats.pendingEvents)} pending · ${formatAdminCount(stats.rejectedEvents)} rejected`,
      icon: FaCalendarAlt,
      tone: CARD_TONES.indigo,
    },
    {
      key: "ticketsSold",
      label: "Tickets Sold",
      value: formatAdminCount(stats.ticketsSold),
      hint: `${formatAdminCount(stats.totalBookings)} ${pluralize(stats.totalBookings, "booking")} · ${formatAdminCount(stats.paidBookings)} paid · ${formatAdminCount(stats.completedBookings)} completed`,
      icon: FaTicketAlt,
      tone: CARD_TONES.pink,
    },
    {
      key: "totalRevenue",
      label: "Ticket Revenue",
      value: formatAdminCurrency(stats.totalRevenue),
      hint: "Paid and completed ticket sales across all events.",
      icon: FaDollarSign,
      tone: CARD_TONES.green,
    },
  ];

  const userBreakdown = [
    {
      key: "attendees",
      label: "Attendees",
      value: formatAdminCount(stats.attendees),
      icon: FaUsers,
    },
    {
      key: "organizers",
      label: "Organizers",
      value: formatAdminCount(stats.organizers),
      icon: FaUsers,
    },
    {
      key: "admins",
      label: "Admins",
      value: formatAdminCount(stats.admins),
      icon: FaUserShield,
      valueClass: "text-amber-300",
      iconClass: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },
    {
      key: "blockedUsers",
      label: "Blocked Users",
      value: formatAdminCount(stats.blockedUsers),
      icon: FaBan,
      valueClass: "text-red-300",
      iconClass: "border-red-500/20 bg-red-500/10 text-red-300",
    },
    {
      key: "premiumOrganizers",
      label: "Premium Organizers",
      value: formatAdminCount(stats.premiumOrganizers),
      icon: FaCrown,
      valueClass: "text-yellow-300",
      iconClass: "border-yellow-500/20 bg-yellow-500/10 text-yellow-300",
    },
    {
      key: "totalOrganizations",
      label: "Organizations",
      value: formatAdminCount(stats.totalOrganizations),
      icon: FaBuilding,
    },
  ];

  const platformActivity = [
    {
      key: "upcomingEvents",
      label: "Upcoming Events",
      value: formatAdminCount(stats.upcomingEvents),
      icon: FaCalendarAlt,
      valueClass: "text-indigo-300",
      iconClass: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
    },
    {
      key: "pendingEvents",
      label: "Pending Event Reviews",
      value: formatAdminCount(stats.pendingEvents),
      icon: FaClock,
      valueClass: "text-amber-300",
      iconClass: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },
    {
      key: "pendingBookings",
      label: "Pending Bookings",
      value: formatAdminCount(stats.pendingBookings),
      icon: FaTicketAlt,
      valueClass: "text-amber-300",
      iconClass: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },
    {
      key: "cancelledBookings",
      label: "Cancelled Bookings",
      value: formatAdminCount(stats.cancelledBookings),
      icon: FaBan,
      valueClass: "text-red-300",
      iconClass: "border-red-500/20 bg-red-500/10 text-red-300",
    },
    {
      key: "totalPayments",
      label: "Total Payments",
      value: formatAdminCount(stats.totalPayments),
      icon: FaCreditCard,
    },
    {
      key: "pendingPayments",
      label: "Pending Payments",
      value: formatAdminCount(stats.pendingPayments),
      icon: FaClock,
      valueClass: "text-amber-300",
      iconClass: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },
    {
      key: "premiumPayments",
      label: "Premium Payments",
      value: formatAdminCount(stats.premiumPayments),
      icon: FaCrown,
      valueClass: "text-yellow-300",
      iconClass: "border-yellow-500/20 bg-yellow-500/10 text-yellow-300",
    },
    {
      key: "premiumRevenue",
      label: "Premium Revenue",
      value: formatAdminCurrency(stats.premiumRevenue),
      icon: FaDollarSign,
      valueClass: "text-green-300",
      iconClass: "border-green-500/20 bg-green-500/10 text-green-300",
    },
  ];

  return (
    <div className="mt-6 space-y-6">
      <section aria-label="Platform statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {primaryCards.map(({ key, ...card }) => (
            <StatCard key={key} {...card} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="admin-user-breakdown-heading"
        className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6"
      >
        <h2
          id="admin-user-breakdown-heading"
          className="text-base font-bold text-white"
        >
          Users &amp; Organizations
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Account distribution, premium access, and blocked accounts across
          Tixora.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {userBreakdown.map(({ key, ...item }) => (
            <MetricTile key={key} {...item} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="admin-platform-activity-heading"
        className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6"
      >
        <h2
          id="admin-platform-activity-heading"
          className="text-base font-bold text-white"
        >
          Activity &amp; Payments
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Moderation queues, booking status, and payment totals across the
          platform.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {platformActivity.map(({ key, ...item }) => (
            <MetricTile key={key} {...item} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="admin-quick-actions-heading"
        className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6"
      >
        <h2
          id="admin-quick-actions-heading"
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
                className="group flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.025] p-4 transition-colors hover:border-amber-400/30 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconClass}`}
                >
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-bold text-white transition-colors group-hover:text-amber-200">
                    {label}
                    <FaArrowRight
                      size={9}
                      aria-hidden="true"
                      className="text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-300"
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

export default function AdminOverviewItems({
  stats = null,
  loadError = "",
}) {
  if (loadError) {
    return <OverviewLoadError message={loadError} />;
  }

  if (!stats) {
    return (
      <OverviewLoadError message="We couldn't load platform statistics right now. Please try again." />
    );
  }

  return <OverviewContent stats={stats} />;
}
