"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaCalendarAlt,
  FaExclamationTriangle,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import {
  trapDialogFocus,
  useDialogBehavior,
} from "@/hooks/useDialogBehavior";
import { deleteEvent } from "@/lib/api/events/actions";
import { formatEventDate } from "@/utils/eventDisplay";
import { formatEventStatus } from "@/utils/eventForm";

export default function DeleteEventModal({
  event,
  onClose,
  onDeleted,
  onMissing,
}) {
  const [errorMessage, setErrorMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const isBusy = isDeleting;

  useDialogBehavior({ onClose, isBusy });

  const handleBackdropMouseDown = (mouseEvent) => {
    if (mouseEvent.target === mouseEvent.currentTarget && !isBusy) {
      onClose();
    }
  };

  const handleDelete = async () => {
    if (isBusy) return;

    setErrorMessage("");
    setIsDeleting(true);

    let result;
    try {
      result = await deleteEvent(event._id);
    } catch {
      const message =
        "Unable to reach the Tixora server. Check your connection and try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsDeleting(false);
      return;
    }

    if (!result?.ok) {
      if (result?.status === 404 || result?.code === "NOT_FOUND") {
        const message =
          "This event no longer exists and was removed from your list.";
        toast(message);
        onMissing(event._id, message);
        return;
      }

      const message =
        result?.message ||
        "Unable to delete your event right now. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsDeleting(false);
      return;
    }

    const message = result.message || "Event deleted successfully.";
    toast.success(message);
    onDeleted(result.deletedId || event._id, message);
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
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-event-dialog-title"
          aria-describedby="delete-event-dialog-description"
          onKeyDown={trapDialogFocus}
          className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/5 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-300">
                <FaTrash size={15} aria-hidden="true" />
              </span>
              <h2
                id="delete-event-dialog-title"
                className="text-lg font-bold text-white"
              >
                Delete Event
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              aria-label="Close delete event dialog"
              className="shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaTimes size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <p
              id="delete-event-dialog-description"
              className="text-sm leading-relaxed text-slate-300"
            >
              This permanently removes the event listing and cannot be undone.
              Events with active bookings cannot be deleted.
            </p>

            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3">
              <p className="break-words text-sm font-bold text-white">
                {event.title}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <FaCalendarAlt size={10} aria-hidden="true" />
                  {formatEventDate(event.date)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-slate-300">
                  {formatEventStatus(event.status)}
                </span>
              </div>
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
              disabled={isBusy}
              autoFocus
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isBusy}
              aria-busy={isBusy}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-600 px-5 text-sm font-bold text-white shadow-lg shadow-red-600/15 transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isBusy ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              ) : (
                <FaTrash size={11} aria-hidden="true" />
              )}
              {isBusy ? "Deleting..." : "Delete Event"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
