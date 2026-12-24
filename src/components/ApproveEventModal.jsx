"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaTimes,
} from "react-icons/fa";
import {
  trapDialogFocus,
  useDialogBehavior,
} from "@/hooks/useDialogBehavior";
import { approveEvent } from "@/lib/api/admin/actions";
import {
  formatAdminEventDate,
  formatAdminEventStatus,
} from "@/utils/adminEvents";
import { formatEventPrice } from "@/utils/eventDisplay";

export default function ApproveEventModal({
  event,
  onClose,
  onApproved,
  onMissing,
}) {
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useDialogBehavior({ onClose, isBusy: isSubmitting });

  const handleBackdropMouseDown = (mouseEvent) => {
    if (mouseEvent.target === mouseEvent.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  const handleApprove = async () => {
    if (isSubmitting) return;

    setErrorMessage("");
    setIsSubmitting(true);

    let result;
    try {
      result = await approveEvent(event._id);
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
        "We couldn't approve this event right now. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    const message = result.message || "Event approved and published.";
    toast.success(message);
    onApproved(result.event, message);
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
          aria-labelledby="approve-event-dialog-title"
          aria-describedby="approve-event-dialog-description"
          onKeyDown={trapDialogFocus}
          className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/5 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-500/20 bg-green-500/10 text-green-300">
                <FaCheckCircle size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="approve-event-dialog-title"
                  className="text-lg font-bold text-white"
                >
                  Approve Event
                </h2>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-green-300">
                  Publish to the catalog
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Close approve event dialog"
              className="shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaTimes size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <p
              id="approve-event-dialog-description"
              className="text-sm leading-relaxed text-slate-300"
            >
              Approve this event? It will be published to the public events
              catalog for attendees to discover and book.
            </p>

            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 break-words text-sm font-bold text-white">
                  {event.title}
                </p>
                <span className="shrink-0 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  {formatAdminEventStatus(event.status)}
                </span>
              </div>
              <p className="mt-2 break-words text-xs text-slate-400">
                {event.organizationName}
                {event.organizationEmail ? ` · ${event.organizationEmail}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/5 pt-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <FaCalendarAlt size={10} aria-hidden="true" />
                  {formatAdminEventDate(event.date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaMapMarkerAlt size={10} aria-hidden="true" />
                  {event.location}
                </span>
                <span className="font-semibold text-slate-200">
                  {event.category}
                </span>
                <span className="font-semibold text-green-300">
                  {formatEventPrice(event.price)}
                </span>
              </div>
              <p className="mt-3 max-h-24 overflow-y-auto whitespace-pre-line border-t border-white/5 pt-3 text-xs leading-relaxed text-slate-300">
                {event.description}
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
              type="button"
              onClick={handleApprove}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-5 text-sm font-bold text-white shadow-lg shadow-green-500/15 transition-shadow hover:shadow-green-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              ) : (
                <FaCheckCircle size={12} aria-hidden="true" />
              )}
              {isSubmitting ? "Approving..." : "Approve Event"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
