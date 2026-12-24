"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaExclamationTriangle,
  FaTicketAlt,
  FaTimes,
  FaTimesCircle,
} from "react-icons/fa";
import AttendeeBookingStatusBadge from "@/components/AttendeeBookingStatusBadge";
import {
  trapDialogFocus,
  useDialogBehavior,
} from "@/hooks/useDialogBehavior";
import { cancelBooking } from "@/lib/api/bookings/actions";
import { formatAttendeeCurrency } from "@/utils/attendeeStats";
import { formatEventDate } from "@/utils/eventDisplay";

const MAX_REASON_LENGTH = 300;

export default function CancelBookingModal({
  booking,
  onClose,
  onCancelled,
  onMissing,
}) {
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  useDialogBehavior({ onClose, isBusy: isCancelling });

  const isPaid = booking.status === "paid";

  const handleBackdropMouseDown = (mouseEvent) => {
    if (mouseEvent.target === mouseEvent.currentTarget && !isCancelling) {
      onClose();
    }
  };

  const handleCancel = async (submitEvent) => {
    submitEvent.preventDefault();
    if (isCancelling) return;

    setErrorMessage("");
    setIsCancelling(true);

    let result;
    try {
      result = await cancelBooking(booking._id, reason);
    } catch {
      const message =
        "Unable to reach the Tixora server. Check your connection and try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsCancelling(false);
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
        "Unable to cancel this booking right now. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsCancelling(false);
      return;
    }

    const message = result.message || "Booking cancelled and seats released.";
    toast.success(message);
    onCancelled(result.booking, message);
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
        <form
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-booking-dialog-title"
          aria-describedby="cancel-booking-dialog-description"
          onSubmit={handleCancel}
          noValidate
          onKeyDown={trapDialogFocus}
          className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/5 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-300">
                <FaTimesCircle size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="cancel-booking-dialog-title"
                  className="text-lg font-bold text-white"
                >
                  Cancel Booking
                </h2>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-red-300">
                  Release your seats
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isCancelling}
              aria-label="Close cancel booking dialog"
              className="shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaTimes size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <p
              id="cancel-booking-dialog-description"
              className="text-sm leading-relaxed text-slate-300"
            >
              {isPaid
                ? "Cancel this booking? This releases your seats and cannot be undone. It does not automatically issue a refund; contact the organizer if you need payment help."
                : "Cancel this pending booking? This releases your held seats and cannot be undone."}
            </p>

            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 break-words text-sm font-bold text-white">
                  {booking.eventTitle}
                </p>
                <AttendeeBookingStatusBadge status={booking.status} />
              </div>
              {booking.organizationName && (
                <p className="mt-0.5 break-words text-xs text-slate-400">
                  {booking.organizationName}
                </p>
              )}
              <dl className="mt-3 space-y-2 border-t border-white/5 pt-3 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <dt className="shrink-0 text-slate-500">Event Date</dt>
                  <dd className="text-right font-medium text-slate-300">
                    {formatEventDate(booking.eventDate)}
                  </dd>
                </div>
                {booking.eventLocation && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="shrink-0 text-slate-500">Location</dt>
                    <dd className="min-w-0 break-words text-right font-medium text-slate-300">
                      {booking.eventLocation}
                    </dd>
                  </div>
                )}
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
                  <dt className="text-slate-500">Total</dt>
                  <dd className="font-semibold text-pink-300">
                    {formatAttendeeCurrency(booking.amount)}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label
                  htmlFor="cancel-booking-reason"
                  className="text-xs font-semibold text-slate-300"
                >
                  Reason for cancellation{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <span
                  id="cancel-booking-reason-count"
                  className="text-[10px] font-medium text-slate-500"
                >
                  {reason.length}/{MAX_REASON_LENGTH}
                </span>
              </div>
              <textarea
                id="cancel-booking-reason"
                value={reason}
                onChange={(changeEvent) => setReason(changeEvent.target.value)}
                maxLength={MAX_REASON_LENGTH}
                rows={3}
                disabled={isCancelling}
                aria-describedby="cancel-booking-reason-count"
                placeholder="Tell the organizer why you're cancelling"
                className="w-full resize-y rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-red-500/40 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/15 disabled:cursor-not-allowed disabled:opacity-60"
              />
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
              disabled={isCancelling}
              autoFocus
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Keep Booking
            </button>
            <button
              type="submit"
              disabled={isCancelling}
              aria-busy={isCancelling}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 text-sm font-bold text-white shadow-lg shadow-red-500/15 transition-shadow hover:shadow-red-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCancelling ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              ) : (
                <FaTimesCircle size={12} aria-hidden="true" />
              )}
              {isCancelling ? "Cancelling..." : "Cancel Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
