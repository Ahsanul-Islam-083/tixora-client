"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaExclamationTriangle,
  FaTimes,
  FaUserCog,
} from "react-icons/fa";
import {
  trapDialogFocus,
  useDialogBehavior,
} from "@/hooks/useDialogBehavior";
import { updateUserRole } from "@/lib/api/admin/actions";
import {
  ADMIN_USER_ROLES,
  formatAdminUserRole,
  normalizeAdminUserRole,
} from "@/utils/adminUsers";

const ROLE_DESCRIPTIONS = {
  attendee: "Can book tickets and manage their own bookings.",
  organizer: "Can create events and manage attendees for their events.",
  admin: "Can manage users, moderate events, and review platform payments.",
};

const ROLE_CHOICES = ADMIN_USER_ROLES.map((value) => ({
  value,
  label: formatAdminUserRole(value),
  description: ROLE_DESCRIPTIONS[value],
}));

export default function ChangeUserRoleModal({
  user,
  onClose,
  onRoleChanged,
  onMissing,
}) {
  const [selectedRole, setSelectedRole] = useState(() =>
    normalizeAdminUserRole(user.role) || "attendee"
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useDialogBehavior({ onClose, isBusy: isSubmitting });

  const isSameRole = selectedRole === user.role;

  const handleBackdropMouseDown = (mouseEvent) => {
    if (mouseEvent.target === mouseEvent.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    if (isSubmitting || isSameRole) return;

    setErrorMessage("");
    setIsSubmitting(true);

    let result;
    try {
      result = await updateUserRole(user.id, selectedRole);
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
        "We couldn't update this user's role right now. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    const message =
      result.message || `User role updated to ${selectedRole}.`;
    toast.success(message);
    onRoleChanged(result.user, message);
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
          aria-labelledby="change-user-role-dialog-title"
          aria-describedby="change-user-role-dialog-description"
          onSubmit={handleSubmit}
          noValidate
          onKeyDown={trapDialogFocus}
          className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/5 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-300">
                <FaUserCog size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="change-user-role-dialog-title"
                  className="text-lg font-bold text-white"
                >
                  Change User Role
                </h2>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                  Account permissions
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Close change role dialog"
              className="shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaTimes size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <p
              id="change-user-role-dialog-description"
              className="text-sm leading-relaxed text-slate-300"
            >
              Choose a new role for this account. Role changes take effect
              immediately.
            </p>

            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3.5">
              <p className="break-words text-sm font-bold text-white">
                {user.name}
              </p>
              <p className="mt-0.5 break-all text-xs text-slate-400">
                {user.email}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Current role:{" "}
                <span className="font-semibold text-slate-200">
                  {formatAdminUserRole(user.role)}
                </span>
              </p>
            </div>

            <fieldset disabled={isSubmitting}>
              <legend className="mb-2 text-xs font-semibold text-slate-300">
                New role
              </legend>
              <div className="space-y-2">
                {ROLE_CHOICES.map((option) => {
                  const isSelected = selectedRole === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                        isSelected
                          ? "border-indigo-400/50 bg-indigo-500/10"
                          : "border-white/10 bg-slate-950/40 hover:border-white/20"
                      } ${
                        isSubmitting
                          ? "cursor-not-allowed opacity-60"
                          : "cursor-pointer"
                      }`}
                    >
                      <input
                        type="radio"
                        name="new-user-role"
                        value={option.value}
                        checked={isSelected}
                        onChange={(changeEvent) =>
                          setSelectedRole(changeEvent.target.value)
                        }
                        disabled={isSubmitting}
                        className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-indigo-500 disabled:cursor-not-allowed"
                      />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
                          {option.label}
                          {option.value === user.role && (
                            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Current
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-400">
                          {option.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <p className="text-xs leading-relaxed text-slate-400">
              {isSameRole
                ? "Select a different role to continue."
                : `This account will change from ${formatAdminUserRole(user.role)} to ${formatAdminUserRole(selectedRole)}.`}
            </p>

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
              disabled={isSubmitting || isSameRole}
              aria-busy={isSubmitting}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-pink-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              ) : (
                <FaUserCog size={12} aria-hidden="true" />
              )}
              {isSubmitting ? "Updating Role..." : "Update Role"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
