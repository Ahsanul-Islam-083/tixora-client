"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  FaCheckCircle,
  FaClock,
  FaCrown,
  FaDollarSign,
  FaExclamationTriangle,
  FaReceipt,
  FaRedo,
  FaSearch,
  FaTicketAlt,
  FaTimesCircle,
  FaUndo,
} from "react-icons/fa";
import {
  filterAttendeePayments,
  formatAttendeePaymentStatus,
  formatAttendeePaymentType,
  getAttendeePaymentDate,
  getAttendeePaymentStatusGroup,
  getAttendeePaymentSummary,
  getAttendeePaymentTitle,
} from "@/utils/attendeePayments";
import { formatAttendeeCurrency } from "@/utils/attendeeStats";
import { formatEventDate } from "@/utils/eventDisplay";

const TYPE_FILTERS = [
  { value: "all", label: "All types" },
  { value: "ticket", label: "Event Ticket" },
  { value: "premium", label: "Tixora Premium" },
];

const TYPE_TONES = {
  ticket: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
  premium: "border-yellow-500/20 bg-yellow-500/10 text-yellow-300",
  other: "border-white/10 bg-white/[0.04] text-slate-300",
};

const STATUS_TONES = {
  paid: {
    badge: "border-green-500/20 bg-green-500/10 text-green-300",
    icon: FaCheckCircle,
  },
  pending: {
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    icon: FaClock,
  },
  failed: {
    badge: "border-red-500/20 bg-red-500/10 text-red-300",
    icon: FaTimesCircle,
  },
  cancelled: {
    badge: "border-slate-500/20 bg-slate-500/10 text-slate-300",
    icon: FaTimesCircle,
  },
  refunded: {
    badge: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
    icon: FaUndo,
  },
  unknown: {
    badge: "border-slate-500/20 bg-slate-500/10 text-slate-300",
    icon: FaExclamationTriangle,
  },
};

const inputClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/40 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/15";

function PaymentsLoadError({ message }) {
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
          Payment history unavailable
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

function PaymentTypeBadge({ type }) {
  const key = type === "ticket" || type === "premium" ? type : "other";
  const Icon = key === "premium" ? FaCrown : key === "ticket" ? FaTicketAlt : FaReceipt;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${TYPE_TONES[key]}`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatAttendeePaymentType(type)}
    </span>
  );
}

function PaymentStatusBadge({ status }) {
  const group = getAttendeePaymentStatusGroup(status);
  const tone = STATUS_TONES[group] || STATUS_TONES.unknown;
  const Icon = tone.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tone.badge}`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatAttendeePaymentStatus(status)}
    </span>
  );
}

function PaymentsBoard({ initialPayments }) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const summary = getAttendeePaymentSummary(initialPayments);
  const filteredPayments = filterAttendeePayments(initialPayments, {
    query,
    type: typeFilter,
  });
  const hasFilters = query.trim() !== "" || typeFilter !== "all";
  const summaryChips = [
    {
      key: "total",
      label: "Total",
      value: summary.total.toLocaleString("en-US"),
      className: "border-white/10 bg-white/[0.04] text-slate-200",
    },
    {
      key: "paidTotal",
      label: "Paid total",
      value: formatAttendeeCurrency(summary.totalPaid),
      icon: FaDollarSign,
      className: "border-green-500/20 bg-green-500/10 text-green-300",
    },
    {
      key: "tickets",
      label: "Ticket payments",
      value: summary.ticket.toLocaleString("en-US"),
      icon: FaTicketAlt,
      className: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
    },
    {
      key: "premium",
      label: "Premium payments",
      value: summary.premium.toLocaleString("en-US"),
      icon: FaCrown,
      className: "border-yellow-500/20 bg-yellow-500/10 text-yellow-300",
    },
    {
      key: "pending",
      label: "Pending",
      value: summary.pending.toLocaleString("en-US"),
      icon: FaClock,
      className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },
    {
      key: "failed",
      label: "Failed",
      value: summary.failed.toLocaleString("en-US"),
      icon: FaTimesCircle,
      className: "border-red-500/20 bg-red-500/10 text-red-300",
    },
  ];

  const clearFilters = () => {
    setQuery("");
    setTypeFilter("all");
  };

  return (
    <div>
      <div
        role="group"
        aria-label="Payment summary"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        {summaryChips.map(({ key, label, value, icon: Icon, className }) => (
          <span
            key={key}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${className}`}
          >
            {Icon && <Icon size={10} aria-hidden="true" />}
            {label} {value}
          </span>
        ))}
      </div>

      {initialPayments.length === 0 ? (
        <section
          aria-labelledby="empty-payments-heading"
          className="mt-5 rounded-2xl border border-white/10 bg-slate-900/40 p-8 text-center shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-12"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-500/15 to-indigo-500/15 text-pink-300">
            <FaReceipt size={24} aria-hidden="true" />
          </div>
          <h2
            id="empty-payments-heading"
            className="mt-5 text-xl font-bold text-white"
          >
            No payment records yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            Completed, pending, and failed payments for event tickets and Tixora
            Premium upgrades will appear here with transaction references.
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
          aria-labelledby="payment-history-heading"
          className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4 sm:px-6">
            <h2
              id="payment-history-heading"
              className="text-base font-bold text-white"
            >
              Payment History
            </h2>
            <span className="shrink-0 text-xs font-medium text-slate-500">
              {hasFilters
                ? `${filteredPayments.length} of ${initialPayments.length}`
                : `${initialPayments.length} ${initialPayments.length === 1 ? "payment" : "payments"}`}
            </span>
          </div>

          <div className="border-b border-white/5 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="payment-search"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Search payments
                </label>
                <div className="relative">
                  <FaSearch
                    size={12}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="payment-search"
                    type="search"
                    value={query}
                    onChange={(changeEvent) => setQuery(changeEvent.target.value)}
                    maxLength={100}
                    autoComplete="off"
                    placeholder="Search transaction, event, or status"
                    className={`${inputClassName} pl-10`}
                  />
                </div>
              </div>
              <div className="w-full sm:w-52">
                <label
                  htmlFor="payment-type-filter"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Type
                </label>
                <select
                  id="payment-type-filter"
                  value={typeFilter}
                  onChange={(changeEvent) =>
                    setTypeFilter(changeEvent.target.value)
                  }
                  className={inputClassName}
                >
                  {TYPE_FILTERS.map((option) => (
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

          {filteredPayments.length === 0 ? (
            <div className="p-8 text-center sm:p-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
                <FaSearch size={17} aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">
                No payments match your filters
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
                Try a different search term or payment type to find the record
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
                aria-label="Payment history"
                className="w-full min-w-[940px] border-collapse text-left"
              >
                <thead>
                  <tr className="border-b border-white/5 bg-slate-950/30">
                    {[
                      "Transaction",
                      "Description",
                      "Date",
                      "Type",
                      "Amount",
                      "Status",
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
                  {filteredPayments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="border-b border-white/5 align-top transition-colors last:border-b-0 hover:bg-white/[0.025]"
                    >
                      <th scope="row" className="px-5 py-4 pl-6 font-normal">
                        <span className="block max-w-[200px] break-all font-mono text-xs text-slate-300">
                          {payment.transactionId}
                        </span>
                      </th>
                      <td className="px-5 py-4">
                        <p className="max-w-[260px] break-words text-sm font-semibold text-slate-100">
                          {getAttendeePaymentTitle(payment)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        <time dateTime={getAttendeePaymentDate(payment) || undefined}>
                          {formatEventDate(getAttendeePaymentDate(payment))}
                        </time>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <PaymentTypeBadge type={payment.paymentType} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-pink-300">
                        {formatAttendeeCurrency(payment.amount)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 pr-6">
                        <PaymentStatusBadge status={payment.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function PaymentsTable({
  payments = [],
  loadError = "",
}) {
  if (loadError) {
    return <PaymentsLoadError message={loadError} />;
  }

  return <PaymentsBoard initialPayments={payments} />;
}
