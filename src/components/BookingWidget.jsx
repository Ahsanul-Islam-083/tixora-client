"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  FaCheck,
  FaExclamationTriangle,
  FaLock,
  FaMinus,
  FaPlus,
} from "react-icons/fa";
import { useSession } from "@/lib/auth-client";
import { buildAuthHref, getDashboardPath } from "@/lib/authRedirect";
import {
  getEventBookingAvailability,
  normalizeTicketQuantity,
} from "@/utils/eventDetails";
import {
  formatEventCapacity,
  formatEventPrice,
} from "@/utils/eventDisplay";

const primaryButtonClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButtonClass =
  "inline-flex h-11 w-full items-center justify-center rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5";

const disabledButtonClass =
  "inline-flex h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-slate-800 px-5 text-sm font-bold text-slate-400";

const subscribeToHydration = () => () => {};
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

const getSafeCheckoutUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
};

export default function BookingWidget({
  ticketPrice,
  availableSeats,
  eventId,
  eventDate,
  isEnded = false,
}) {
  const { data: session, isPending } = useSession();
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot
  );
  const isSessionPending = !isHydrated || isPending;
  const user = session?.user || null;
  const role = user?.role || "attendee";

  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const [closedByServer, setClosedByServer] = useState(false);

  const numericPrice = Number(ticketPrice);
  const hasValidPrice = Number.isFinite(numericPrice) && numericPrice >= 0;
  const priceText = hasValidPrice ? formatEventPrice(numericPrice) : "Unavailable";

  const bookingAvailability = getEventBookingAvailability({
    date: eventDate,
    capacity: availableSeats,
  });
  const ended =
    Boolean(isEnded) || closedByServer || bookingAvailability.isEnded;
  const soldOut = bookingAvailability.isSoldOut;
  const maxQuantity =
    ended || soldOut || !hasValidPrice ? 0 : bookingAvailability.maxQuantity;
  const canBook = maxQuantity > 0;

  const safeQuantity =
    maxQuantity > 0 ? normalizeTicketQuantity(quantity, maxQuantity) : 0;
  const totalAmount =
    hasValidPrice && safeQuantity > 0
      ? (Math.round(numericPrice * 100) * safeQuantity) / 100
      : null;

  const seatsText = ended
    ? "Booking closed"
    : formatEventCapacity(availableSeats) || "Unavailable";

  const eventPath = `/events/${encodeURIComponent(String(eventId || ""))}`;
  const signInHref = buildAuthHref("/login", { redirect: eventPath });
  const registerHref = buildAuthHref("/register", { redirect: eventPath });

  const setTicketQuantity = (nextValue) => {
    setQuantity(normalizeTicketQuantity(nextValue, maxQuantity));
    setCheckoutError(null);
  };

  const handleQuantityChange = (event) => {
    const rawValue = event.target.value;
    if (rawValue === "") {
      setQuantity(1);
      return;
    }

    const nextValue = Number(rawValue);
    if (!Number.isFinite(nextValue)) return;
    setTicketQuantity(nextValue);
  };

  const handleBookTicket = async (event) => {
    event.preventDefault();
    if (isSubmitting || !canBook || !user) return;

    setCheckoutError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "booking",
          eventId,
          quantity: safeQuantity,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const code =
          typeof data?.code === "string" ? data.code : "CHECKOUT_ERROR";

        if (code === "EVENT_ENDED") {
          setClosedByServer(true);
        }

        if (code === "UNAUTHORIZED") {
          setCheckoutError({
            code,
            message:
              "Your session has expired. Please sign in again to continue.",
          });
          return;
        }

        const fallbackMessage =
          code === "INSUFFICIENT_CAPACITY"
            ? "There are not enough seats left for that quantity. Try fewer tickets."
            : "We couldn't start checkout right now. Please try again.";

        setCheckoutError({
          code,
          message:
            typeof data?.message === "string" && data.message.trim()
              ? data.message.trim()
              : fallbackMessage,
        });
        return;
      }

      const checkoutUrl = getSafeCheckoutUrl(data?.url);
      if (!checkoutUrl) {
        setCheckoutError({
          code: "CHECKOUT_ERROR",
          message:
            "Checkout could not be started because the payment link was invalid. Please try again.",
        });
        return;
      }

      window.location.assign(checkoutUrl);
    } catch {
      setCheckoutError({
        code: "NETWORK_ERROR",
        message:
          "Unable to reach checkout right now. Check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="booking-heading"
      className="rounded-3xl border border-white/10 bg-slate-900/50 p-6 shadow-lg shadow-black/10 backdrop-blur-xl sm:p-8 lg:sticky lg:top-24"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="booking-heading" className="text-xl font-bold text-white">
            Booking Details
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Secure ticket checkout powered by Stripe
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
          <FaLock size={15} aria-hidden="true" />
        </span>
      </div>

      <div className="my-6 space-y-4 border-y border-white/5 py-5 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-400">Ticket Price:</span>
          <span
            className={
              hasValidPrice
                ? "text-xl font-extrabold text-pink-400"
                : "font-semibold text-slate-400"
            }
          >
            {priceText}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-400">Availability:</span>
          <span
            className={
              ended
                ? "font-semibold text-slate-300"
                : soldOut
                  ? "font-bold uppercase text-red-400"
                  : "font-semibold text-white"
            }
          >
            {seatsText}
          </span>
        </div>
      </div>

      {isSessionPending ? (
        <div
          role="status"
          aria-live="polite"
          className="space-y-4"
        >
          <span className="sr-only">Checking your account...</span>
          <div className="h-4 w-3/4 animate-pulse rounded-lg bg-slate-800" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-slate-800" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-slate-800/80" />
        </div>
      ) : !user ? (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-slate-300">
            Sign in with an attendee account to reserve your seats and continue
            to secure checkout.
          </p>
          <div className="flex flex-col gap-2.5">
            <Link href={signInHref} className={primaryButtonClass}>
              Sign in to book
            </Link>
            <Link href={registerHref} className={secondaryButtonClass}>
              Create an attendee account
            </Link>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Organizer and admin accounts can browse events, but only attendee
            accounts can book tickets.
          </p>
        </div>
      ) : user.isBlocked ? (
        <div className="space-y-4">
          <div
            role="alert"
            className="flex gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-relaxed text-red-200"
          >
            <FaExclamationTriangle
              size={14}
              aria-hidden="true"
              className="mt-1 shrink-0"
            />
            <p>
              Your account has been blocked, so ticket checkout is unavailable.
              Please contact platform support if you believe this is a mistake.
            </p>
          </div>
          <Link
            href="/unauthorized?reason=blocked"
            className={secondaryButtonClass}
          >
            View account status
          </Link>
        </div>
      ) : role !== "attendee" ? (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-slate-300">
            You are signed in as an {role}. Only attendee accounts can book
            event tickets.
          </p>
          <Link href={getDashboardPath(role)} className={secondaryButtonClass}>
            Go to your dashboard
          </Link>
        </div>
      ) : ended ? (
        <div className="space-y-4">
          <p
            role="status"
            className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-sm leading-relaxed text-slate-300"
          >
            This event has already taken place. Ticket sales are closed.
          </p>
          <button type="button" disabled className={disabledButtonClass}>
            Event Ended
          </button>
        </div>
      ) : !hasValidPrice ? (
        <div className="space-y-4">
          <p
            role="status"
            className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-200"
          >
            Ticket pricing is unavailable for this event right now. Please
            check back later.
          </p>
          <button type="button" disabled className={disabledButtonClass}>
            Booking Unavailable
          </button>
        </div>
      ) : soldOut ? (
        <div className="space-y-4">
          <p
            role="status"
            className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-relaxed text-red-200"
          >
            This event is sold out. All available seats have been claimed.
          </p>
          <button type="button" disabled className={disabledButtonClass}>
            Sold Out
          </button>
        </div>
      ) : (
        <form onSubmit={handleBookTicket} className="space-y-5" noValidate>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="ticket-quantity"
                className="text-sm font-semibold text-slate-200"
              >
                Quantity
              </label>
              <span className="text-xs text-slate-500">
                Max {maxQuantity} per order
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTicketQuantity(safeQuantity - 1)}
                disabled={isSubmitting || safeQuantity <= 1}
                aria-label="Decrease ticket quantity"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FaMinus size={11} aria-hidden="true" />
              </button>
              <input
                id="ticket-quantity"
                type="number"
                inputMode="numeric"
                min={1}
                max={maxQuantity}
                step={1}
                value={safeQuantity || 1}
                onChange={handleQuantityChange}
                disabled={isSubmitting}
                aria-describedby="ticket-quantity-hint"
                className="h-12 w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/60 px-3 text-center text-base font-bold text-white outline-none transition-colors focus:border-pink-500/70 focus-visible:ring-2 focus-visible:ring-pink-500/30 disabled:cursor-not-allowed disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setTicketQuantity(safeQuantity + 1)}
                disabled={isSubmitting || safeQuantity >= maxQuantity}
                aria-label="Increase ticket quantity"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FaPlus size={11} aria-hidden="true" />
              </button>
            </div>
            <p id="ticket-quantity-hint" className="text-xs text-slate-500">
              Choose between 1 and {maxQuantity} tickets, subject to remaining
              seats.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm">
            <span className="font-semibold text-slate-300">Total Amount:</span>
            <span
              aria-live="polite"
              className="text-lg font-extrabold text-white"
            >
              {totalAmount === null ? "Unavailable" : formatEventPrice(totalAmount)}
            </span>
          </div>

          {checkoutError && (
            <div
              role="alert"
              className="flex gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-relaxed text-red-200"
            >
              <FaExclamationTriangle
                size={14}
                aria-hidden="true"
                className="mt-1 shrink-0"
              />
              <div className="space-y-1.5">
                <p>{checkoutError.message}</p>
                {checkoutError.code === "UNAUTHORIZED" && (
                  <Link
                    href={signInHref}
                    className="font-semibold text-pink-300 underline decoration-pink-300/40 underline-offset-4 transition-colors hover:text-pink-200"
                  >
                    Sign in again
                  </Link>
                )}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!canBook || isSubmitting}
            aria-busy={isSubmitting}
            className={primaryButtonClass}
          >
            {isSubmitting ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
                Redirecting to Checkout...
              </>
            ) : (
              <>
                <FaLock size={12} aria-hidden="true" />
                Book Ticket Now
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-400">
            <FaCheck
              size={11}
              aria-hidden="true"
              className="shrink-0 text-green-400"
            />
            <span>Secure payment | Confirmation after checkout</span>
          </p>
        </form>
      )}
    </section>
  );
}
