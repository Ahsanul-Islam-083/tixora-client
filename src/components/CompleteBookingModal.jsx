"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaTicketAlt,
  FaTimes,
} from "react-icons/fa";
import {
  trapDialogFocus,
  useDialogBehavior,
} from "@/hooks/useDialogBehavior";
import { completeBooking } from "@/lib/api/bookings/actions";
import { formatEventDate, formatEventPrice } from "@/utils/eventDisplay";
import { formatBookingStatus } from "@/utils/organizerBookings";

export default function CompleteBookingModal({
  booking,
  onClose,
  onCompleted,
  onMissing,
}) {
  const [errorMessage, setErrorMessage] = useState("");
  const [isCompleting, setIsCompleting] = useState(false);

  useDialogBehavior({ onClose, isBusy: isCompleting });

  const handleBackdropMouseDown = (mouseEvent) => {
    if (
      mouseEvent.target === mouseEvent.currentTarget &&
      !isCompleting
    ) {
      onClose();
    }
  };

  const handleComplete = async () => {
    if (isCompleting) return;

    setErrorMessage("");
    setIsCompleting(true);

    let result;
    try {
      result = await completeBooking(booking._id);
    } catch {
      const message =
        "Unable to reach the Tixora server. Check your connection and try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsCompleting(false);
      return;
    }

    if (!result?.ok) {
      if (result?.status === 404 || result?.code === "NOT_FOUND") {
        const message =
          "This booking no longer exists and was removed from your list.";
        toast(message);
        onMissing(booking._id, message);
        return;
      }

      const message =
        result?.message ||
        "Unable to complete this booking right now. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsCompleting(false);
      return;
    }

    const message = result.message || "Booking marked as completed.";
    toast.success(message);
    onCompleted(result.booking, message);
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        className="flex min-h-full items-center justify-center"
        onMouseDown={handleBackdropMouseDown}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="complete-booking-dialog-title"
          aria-describedby="complete-booking-dialog-description"
          onKeyDown={trapDialogFocus}
          className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/5 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-500/20 bg-green-500/10 text-green-300">
                <FaCheckCircle size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="complete-booking-dialog-title"
                  className="text-lg font-bold text-white"
                >
                  Complete Booking
                </h2>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-green-300">
                  {formatBookingStatus(booking.status)} booking
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isCompleting}
              aria-label="Close complete booking dialog"
              className="shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaTimes size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <p
              id="complete-booking-dialog-description"
              className="text-sm leading-relaxed text-slate-300"
            >
              Mark this paid booking as completed? This confirms the booking has
              been fulfilled and cannot be undone from the dashboard.
            </p>

            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5">
              <div className="min-w-0">
                <p className="break-words text-sm font-bold text-white">
                  {booking.attendeeName}
                </p>
                <p className="mt-0.5 break-all text-xs text-slate-400">
                  {booking.attendeeEmail}
                </p>
              </div>
              <dl className="mt-3 space-y-2 border-t border-white/5 pt-3 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <dt className="shrink-0 text-slate-500">Event</dt>
                  <dd className="min-w-0 break-words text-right font-semibold text-slate-200">
                    {booking.eventTitle}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="shrink-0 text-slate-500">Event Date</dt>
                  <dd className="text-right font-medium text-slate-300">
                    {formatEventDate(booking.eventDate)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-slate-500">
                    <FaTicketAlt size={10} aria-hidden="true" />
                    Tickets
                  </dt>
                  <dd className="font-semibold text-slate-200">
                    {booking.quantity}{" "}
                    {booking.quantity === 1 ? "ticket" : "tickets"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Total Paid</dt>
                  <dd className="font-semibold text-pink-300">
                    {formatEventPrice(booking.amount)}
                  </dd>
                </div>
              </dl>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-200"
              >
                <FaExclamationTriangle
                  size={14}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-red-300"
                />
                <p className="min-w-0 break-words">{errorMessage}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-white/5 bg-slate-950/20 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isCompleting}
              autoFocus
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleComplete}
              disabled={isCompleting}
              aria-busy={isCompleting}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-pink-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCompleting ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              ) : (
                <FaCheckCircle size={12} aria-hidden="true" />
              )}
              {isCompleting ? "Completing..." : "Mark Completed"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
