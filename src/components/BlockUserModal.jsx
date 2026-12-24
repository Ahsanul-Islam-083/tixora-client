"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaBan,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimes,
} from "react-icons/fa";
import {
  trapDialogFocus,
  useDialogBehavior,
} from "@/hooks/useDialogBehavior";
import { setUserBlocked } from "@/lib/api/admin/actions";
import {
  formatAdminUserAccessStatus,
  formatAdminUserRole,
} from "@/utils/adminUsers";

export default function BlockUserModal({
  user,
  onClose,
  onBlockChanged,
  onMissing,
}) {
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useDialogBehavior({ onClose, isBusy: isSubmitting });

  const shouldBlock = !user.isBlocked;

  const handleBackdropMouseDown = (mouseEvent) => {
    if (mouseEvent.target === mouseEvent.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    if (isSubmitting) return;

    setErrorMessage("");
    setIsSubmitting(true);

    let result;
    try {
      result = await setUserBlocked(user.id, shouldBlock);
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
          "This user no longer exists. Refresh the list to see the latest users.";
        toast(message);
        onMissing(user.id, message);
        return;
      }

      const message =
        result?.message ||
        "We couldn't update this user's access right now. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    const message =
      result.message ||
      (shouldBlock
        ? "User blocked successfully."
        : "User unblocked successfully.");
    toast.success(message);
    onBlockChanged(result.user, message);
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
          aria-labelledby="block-user-dialog-title"
          aria-describedby="block-user-dialog-description"
          onSubmit={handleSubmit}
          noValidate
          onKeyDown={trapDialogFocus}
          className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/5 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  shouldBlock
                    ? "border-red-500/20 bg-red-500/10 text-red-300"
                    : "border-green-500/20 bg-green-500/10 text-green-300"
                }`}
              >
                {shouldBlock ? (
                  <FaBan size={15} aria-hidden="true" />
                ) : (
                  <FaCheckCircle size={15} aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <h2
                  id="block-user-dialog-title"
                  className="text-lg font-bold text-white"
                >
                  {shouldBlock ? "Block User" : "Unblock User"}
                </h2>
                <p
                  className={`mt-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    shouldBlock ? "text-red-300" : "text-green-300"
                  }`}
                >
                  {shouldBlock
                    ? "Suspend account access"
                    : "Restore account access"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label={
                shouldBlock
                  ? "Close block user dialog"
                  : "Close unblock user dialog"
              }
              className="shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaTimes size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <p
              id="block-user-dialog-description"
              className="text-sm leading-relaxed text-slate-300"
            >
              {shouldBlock
                ? "Block this account? Blocked users cannot access dashboard features or perform actions until you unblock them."
                : "Unblock this account? This user will regain access to Tixora dashboard features and actions."}
            </p>

            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5">
              <p className="break-words text-sm font-bold text-white">
                {user.name}
              </p>
              <p className="mt-0.5 break-all text-xs text-slate-400">
                {user.email}
              </p>
              <dl className="mt-3 space-y-2 border-t border-white/5 pt-3 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Role</dt>
                  <dd className="font-semibold text-slate-200">
                    {formatAdminUserRole(user.role)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Current status</dt>
                  <dd
                    className={`font-semibold ${
                      user.isBlocked ? "text-red-300" : "text-green-300"
                    }`}
                  >
                    {formatAdminUserAccessStatus(user.isBlocked)}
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
              className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-lg transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                shouldBlock
                  ? "bg-gradient-to-r from-red-500 to-rose-600 shadow-red-500/15 hover:shadow-red-500/30 focus-visible:outline-red-400"
                  : "bg-gradient-to-r from-green-500 to-emerald-600 shadow-green-500/15 hover:shadow-green-500/30 focus-visible:outline-green-400"
              }`}
            >
              {isSubmitting ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              ) : shouldBlock ? (
                <FaBan size={12} aria-hidden="true" />
              ) : (
                <FaCheckCircle size={12} aria-hidden="true" />
              )}
              {isSubmitting
                ? shouldBlock
                  ? "Blocking..."
                  : "Unblocking..."
                : shouldBlock
                  ? "Block User"
                  : "Unblock User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
