"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaExclamationTriangle,
  FaTimes,
  FaTimesCircle,
} from "react-icons/fa";
import {
  trapDialogFocus,
  useDialogBehavior,
} from "@/hooks/useDialogBehavior";
import { rejectEvent } from "@/lib/api/admin/actions";
import {
  formatAdminEventDate,
  formatAdminEventStatus,
} from "@/utils/adminEvents";

const MAX_REASON_LENGTH = 500;

export default function RejectEventModal({
  event,
  onClose,
  onRejected,
  onMissing,
}) {
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useDialogBehavior({ onClose, isBusy: isSubmitting });

  const handleBackdropMouseDown = (mouseEvent) => {
    if (mouseEvent.target === mouseEvent.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  const handleReject = async (submitEvent) => {
    submitEvent.preventDefault();
    if (isSubmitting) return;

    setErrorMessage("");
    const trimmedReason = reason.trim();
    if (trimmedReason && trimmedReason.length < 5) {
      setErrorMessage(
        "Rejection reason must be at least 5 characters when provided."
      );
      return;
    }

    setIsSubmitting(true);

    let result;
    try {
      result = await rejectEvent(event._id, reason);
    } catch {
      const message =
        "Unable to reach the Tixora server. Check your connection and try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    if (!result?.ok) {
      if (result?.status === 404 || result?.code === "NOT_FOUND") {
        const message =
          result?.message ||
          "This event no longer exists. Refresh the list to see the latest events.";
        toast(message);
        onMissing(event._id, message);
        return;
      }

      const message =
        result?.message ||
        "We couldn't reject this event right now. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    const message = result.message || "Event rejected.";
    toast.success(message);
    onRejected(result.event, message);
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
          aria-labelledby="reject-event-dialog-title"
          aria-describedby="reject-event-dialog-description"
          onSubmit={handleReject}
          noValidate
          onKeyDown={trapDialogFocus}
          className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/5 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-300">
                <FaTimesCircle size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="reject-event-dialog-title"
                  className="text-lg font-bold text-white"
                >
                  Reject Event
                </h2>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-red-300">
                  Remove from public catalog
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Close reject event dialog"
              className="shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaTimes size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <p
              id="reject-event-dialog-description"
              className="text-sm leading-relaxed text-slate-300"
            >
              Reject this event? It will be hidden from the public catalog and
              marked as rejected. The organizer will see your reason in their
              dashboard.
            </p>

            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 break-words text-sm font-bold text-white">
                  {event.title}
                </p>
                <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  {formatAdminEventStatus(event.status)}
                </span>
              </div>
              <p className="mt-2 break-words text-xs text-slate-400">
                {event.organizationName}
                {event.organizationEmail ? ` · ${event.organizationEmail}` : ""}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {event.category} · {formatAdminEventDate(event.date)}
              </p>
              <p className="mt-3 max-h-24 overflow-y-auto border-t border-white/5 pt-3 text-xs leading-relaxed text-slate-300">
                {event.description}
              </p>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label
                  htmlFor="reject-event-reason"
                  className="text-xs font-semibold text-slate-300"
                >
                  Rejection reason (optional)
                </label>
                <span className="text-[11px] text-slate-500">
                  {reason.length}/{MAX_REASON_LENGTH}
                </span>
              </div>
              <textarea
                id="reject-event-reason"
                value={reason}
                onChange={(changeEvent) => setReason(changeEvent.target.value)}
                maxLength={MAX_REASON_LENGTH}
                rows={3}
                disabled={isSubmitting}
                placeholder="Explain what needs to change (5-500 characters). Leave blank to use the default guideline message."
                aria-describedby="reject-event-reason-help"
                className="w-full resize-y rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-3 text-sm leading-relaxed text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/40 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/15 disabled:cursor-not-allowed disabled:opacity-60"
              />
              <p
                id="reject-event-reason-help"
                className="mt-1.5 text-xs leading-relaxed text-slate-500"
              >
                Optional. Enter 5-500 characters, or leave blank to use
                Tixora&apos;s default moderation message.
              </p>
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
              disabled={isSubmitting}
              autoFocus
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 text-sm font-bold text-white shadow-lg shadow-red-500/15 transition-shadow hover:shadow-red-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              ) : (
                <FaTimesCircle size={12} aria-hidden="true" />
              )}
              {isSubmitting ? "Rejecting..." : "Reject Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
