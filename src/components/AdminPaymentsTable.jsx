"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaHistory,
  FaRedo,
  FaSearch,
  FaTimes,
  FaTimesCircle,
} from "react-icons/fa";
import Pagination from "@/components/Pagination";
import {
  ADMIN_PAYMENT_STATUS_OPTIONS,
  ADMIN_PAYMENT_TYPE_OPTIONS,
  ADMIN_PAYMENTS_SORT_OPTIONS,
  buildAdminPaymentsHref,
  formatAdminPaymentDate,
  formatAdminPaymentStatus,
  formatAdminPaymentType,
  getAdminPaymentDate,
  getAdminPaymentStatusGroup,
  getAdminPaymentTitle,
  hasActiveAdminPaymentFilters,
  normalizeAdminPaymentsFilters,
} from "@/utils/adminPayments";

const STATUS_TONES = {
  paid: "border-green-500/20 bg-green-500/10 text-green-300",
  pending: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  failed: "border-red-500/20 bg-red-500/10 text-red-300",
  cancelled: "border-slate-500/20 bg-slate-500/10 text-slate-300",
  refunded: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  unknown: "border-slate-500/20 bg-slate-500/10 text-slate-300",
};

const STATUS_ICONS = {
  paid: FaCheckCircle,
  pending: FaClock,
  failed: FaTimesCircle,
  cancelled: FaTimesCircle,
  refunded: FaHistory,
  unknown: FaHistory,
};

const TYPE_TONES = {
  ticket: "border-sky-500/20 bg-sky-500/10 text-sky-300",
  premium: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  other: "border-slate-500/20 bg-slate-500/10 text-slate-300",
};

const inputClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/40 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/15 disabled:cursor-not-allowed disabled:opacity-60";

const currencyFormatters = new Map();

const formatCount = (value) =>
  Number.isFinite(value) ? Math.trunc(value).toLocaleString("en-US") : "0";

const formatPaymentAmount = (amount, currency) => {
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

function AdminPaymentsLoadError({ message }) {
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
          Payments unavailable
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

function PaymentStatusBadge({ value }) {
  const group = getAdminPaymentStatusGroup(value);
  const tone = STATUS_TONES[group] || STATUS_TONES.unknown;
  const Icon = STATUS_ICONS[group] || STATUS_ICONS.unknown;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tone}`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatAdminPaymentStatus(value)}
    </span>
  );
}

function AdminPaymentsBoard({ payments, pagination, appliedFilters }) {
  const router = useRouter();
  const [searchDraft, setSearchDraft] = useState(appliedFilters.search);
  const [isNavigating, startNavigation] = useTransition();

  const hasFilters = hasActiveAdminPaymentFilters(appliedFilters);
  const showClear = hasFilters || searchDraft.trim() !== "";
  const totalPayments = pagination.total;
  const totalLabel = `${formatCount(totalPayments)} ${
    hasFilters ? "matching" : "total"
  } ${totalPayments === 1 ? "payment" : "payments"}`;

  const navigateWithFilters = (updates = {}) => {
    const nextFilters = normalizeAdminPaymentsFilters({
      ...appliedFilters,
      search: searchDraft,
      page: 1,
      ...updates,
    });
    startNavigation(() => {
      router.push(buildAdminPaymentsHref(nextFilters), { scroll: false });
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
    const nextFilters = normalizeAdminPaymentsFilters({
      ...appliedFilters,
      search: "",
      paymentType: "all",
      paymentStatus: "all",
      page: 1,
    });
    startNavigation(() => {
      router.push(buildAdminPaymentsHref(nextFilters), { scroll: false });
    });
  };

  return (
    <div>
      <section
        aria-labelledby="admin-payments-heading"
        aria-busy={isNavigating}
        className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl"
      >
        <div className="flex flex-col gap-3 border-b border-white/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <h2
              id="admin-payments-heading"
              className="text-base font-bold text-white"
            >
              Payment History
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Review ticket purchases and organizer premium subscriptions across
              Tixora. This ledger is read-only.
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300">
            <FaHistory size={10} aria-hidden="true" />
            {totalLabel}
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          aria-label="Filter payments"
          className="border-b border-white/5 p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-[1.8fr_1fr_1fr_1fr]">
            <div className="min-w-0 md:col-span-3 xl:col-span-1">
              <label
                htmlFor="admin-payment-search"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Search payments
              </label>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <FaSearch
                    size={12}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="admin-payment-search"
                    type="search"
                    value={searchDraft}
                    onChange={(changeEvent) =>
                      setSearchDraft(changeEvent.target.value)
                    }
                    maxLength={100}
                    autoComplete="off"
                    placeholder="Payer, email, transaction ID, or event"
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
                htmlFor="admin-payment-type"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Payment type
              </label>
              <select
                id="admin-payment-type"
                value={appliedFilters.paymentType}
                onChange={handleFilterChange("paymentType")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_PAYMENT_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="admin-payment-status"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Payment status
              </label>
              <select
                id="admin-payment-status"
                value={appliedFilters.paymentStatus}
                onChange={handleFilterChange("paymentStatus")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_PAYMENT_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="admin-payment-sort"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Sort by
              </label>
              <select
                id="admin-payment-sort"
                value={appliedFilters.sort}
                onChange={handleFilterChange("sort")}
                disabled={isNavigating}
                className={inputClassName}
              >
                {ADMIN_PAYMENTS_SORT_OPTIONS.map((option) => (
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

        {payments.length === 0 ? (
          <div className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-400">
              {hasFilters ? (
                <FaSearch size={17} aria-hidden="true" />
              ) : (
                <FaHistory size={17} aria-hidden="true" />
              )}
            </div>
            <h3 className="mt-4 text-base font-bold text-white">
              {hasFilters
                ? "No payments match your filters"
                : "No payments recorded yet"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
              {hasFilters
                ? "Try a different search, payment type, or status, or clear the filters to see every transaction."
                : "Ticket purchases and premium subscriptions will appear here as they are processed."}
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
                aria-label="Tixora payments"
                className="w-full min-w-[1120px] border-collapse text-left"
              >
                <thead>
                  <tr className="border-b border-white/5 bg-slate-950/30">
                    {[
                      "Payer",
                      "Payment",
                      "Details",
                      "Amount",
                      "Status",
                      "Date",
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
                  {payments.map((payment) => {
                    const typeTone =
                      TYPE_TONES[payment.paymentType] || TYPE_TONES.other;
                    const dateValue = getAdminPaymentDate(payment);
                    const dateCaption = payment.paidAt ? "Paid" : "Created";
                    const detailTitle = getAdminPaymentTitle(payment);
                    let detailNote;

                    if (payment.paymentType === "premium") {
                      detailNote =
                        payment.organizationEmail ||
                        "Organizer premium subscription";
                    } else if (payment.paymentType === "ticket") {
                      detailNote =
                        payment.organizationEmail ||
                        (payment.bookingId
                          ? "Event ticket booking"
                          : "Ticket purchase");
                    } else {
                      detailNote = payment.organizationEmail || "Platform payment";
                    }

                    return (
                      <tr
                        key={payment._id}
                        className="border-b border-white/5 align-top transition-colors last:border-b-0 hover:bg-white/[0.025]"
                      >
                        <th scope="row" className="px-5 py-4 pl-6 font-normal">
                          <p className="max-w-[210px] break-words text-sm font-semibold text-slate-200">
                            {payment.userName}
                          </p>
                          <p className="mt-1 max-w-[240px] break-all text-xs text-slate-400">
                            {payment.userEmail}
                          </p>
                        </th>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${typeTone}`}
                          >
                            {formatAdminPaymentType(payment.paymentType)}
                          </span>
                          <span
                            title={payment.transactionId}
                            className="mt-1.5 block max-w-[230px] break-all font-mono text-[11px] leading-relaxed text-slate-400"
                          >
                            {payment.transactionId}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="max-w-[240px] break-words text-sm font-semibold text-slate-200">
                            {detailTitle}
                          </p>
                          <p className="mt-1 max-w-[240px] break-all text-xs text-slate-400">
                            {detailNote}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-green-300">
                          {formatPaymentAmount(
                            payment.amount,
                            payment.currency
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <PaymentStatusBadge value={payment.paymentStatus} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 pr-6">
                          {dateValue ? (
                            <time
                              dateTime={dateValue}
                              className="block text-sm font-semibold text-slate-200"
                            >
                              {formatAdminPaymentDate(dateValue)}
                            </time>
                          ) : (
                            <span className="text-sm text-slate-400">
                              {formatAdminPaymentDate(dateValue)}
                            </span>
                          )}
                          <p className="mt-1 text-xs text-slate-500">
                            {dateCaption}
                          </p>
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
                  ariaLabel="Payment list pagination"
                  buildHref={(page) =>
                    buildAdminPaymentsHref(appliedFilters, { page })
                  }
                />
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default function AdminPaymentsTable({
  payments = [],
  pagination,
  filters = {},
  loadError = "",
}) {
  if (loadError) {
    return <AdminPaymentsLoadError message={loadError} />;
  }

  const normalizedFilters = normalizeAdminPaymentsFilters(filters);
  const safePagination = pagination || {
    page: normalizedFilters.page,
    limit: normalizedFilters.limit,
    total: payments.length,
    pages: payments.length > 0 ? 1 : 0,
    hasNextPage: false,
    hasPrevPage: false,
  };

  return (
    <AdminPaymentsBoard
      payments={payments}
      pagination={safePagination}
      appliedFilters={normalizedFilters}
    />
  );
}
