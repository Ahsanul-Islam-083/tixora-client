"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaEdit,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaInfoCircle,
  FaPlus,
  FaRedo,
  FaTicketAlt,
  FaTimes,
  FaTimesCircle,
  FaTrash,
} from "react-icons/fa";
import DeleteEventModal from "@/components/DeleteEventModal";
import EditEventModal from "@/components/EditEventModal";
import {
  formatEventCapacity,
  formatEventDate,
  formatEventPrice,
} from "@/utils/eventDisplay";
import {
  formatEventStatus,
  getSafeEventBannerUrl,
} from "@/utils/eventForm";

const STATUS_TONES = {
  pending: {
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    icon: FaClock,
  },
  approved: {
    badge: "border-green-500/20 bg-green-500/10 text-green-300",
    icon: FaCheckCircle,
  },
  rejected: {
    badge: "border-red-500/20 bg-red-500/10 text-red-300",
    icon: FaTimesCircle,
  },
};

const NOTICE_TONES = {
  success: {
    wrapper: "border-green-500/20 bg-green-500/[0.06] text-green-100",
    icon: "text-green-400",
    Icon: FaCheckCircle,
  },
  info: {
    wrapper: "border-indigo-500/20 bg-indigo-500/[0.06] text-indigo-100",
    icon: "text-indigo-300",
    Icon: FaInfoCircle,
  },
};

const sameEventId = (left, right) =>
  String(left || "").toLowerCase() === String(right || "").toLowerCase();

function ManageEventsLoadError({ message }) {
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
          Events unavailable
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          {message}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          disabled={isPending}
          className="mt-5 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-60"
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

function EventStatusBadge({ status }) {
  const key =
    typeof status === "string" ? status.trim().toLowerCase() : "pending";
  const tone = STATUS_TONES[key] || STATUS_TONES.pending;
  const Icon = tone.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tone.badge}`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatEventStatus(status)}
    </span>
  );
}

function EventThumbnail({ event }) {
  const bannerUrl = getSafeEventBannerUrl(event.banner);

  if (bannerUrl) {
    return (
      <Image
        src={bannerUrl}
        alt=""
        width={64}
        height={44}
        unoptimized
        className="h-11 w-16 shrink-0 rounded-lg border border-white/10 object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-pink-500/15 bg-gradient-to-br from-pink-500/15 to-indigo-500/15 text-pink-300/70"
    >
      <FaTicketAlt size={16} />
    </span>
  );
}

function ManageEventsBoard({ initialEvents }) {
  const [events, setEvents] = useState(() => initialEvents);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [notice, setNotice] = useState(null);

  const counts = events.reduce(
    (totals, event) => {
      const status =
        typeof event.status === "string"
          ? event.status.trim().toLowerCase()
          : "pending";
      if (Object.prototype.hasOwnProperty.call(totals, status)) {
        totals[status] += 1;
      }
      return totals;
    },
    { pending: 0, approved: 0, rejected: 0 }
  );

  const handleUpdated = (updatedEvent, message) => {
    setEvents((current) =>
      current.map((event) =>
        sameEventId(event._id, updatedEvent._id) ? updatedEvent : event
      )
    );
    setEditingEvent(null);
    setNotice({
      tone: "success",
      message:
        message || "Event updated and submitted for admin approval.",
    });
  };

  const handleDeleted = (deletedId, message) => {
    setEvents((current) =>
      current.filter((event) => !sameEventId(event._id, deletedId))
    );
    setDeletingEvent(null);
    setNotice({ tone: "success", message: message || "Event deleted successfully." });
  };

  const handleMissing = (missingId) => {
    setEvents((current) =>
      current.filter((event) => !sameEventId(event._id, missingId))
    );
    setDeletingEvent(null);
    setNotice({
      tone: "info",
      message: "This event no longer exists and was removed from your list.",
    });
  };

  const noticeTone = notice ? NOTICE_TONES[notice.tone] || NOTICE_TONES.info : null;

  return (
    <div>
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Event status summary"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200">
            Total {events.length}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
            <FaClock size={10} aria-hidden="true" />
            Pending {counts.pending}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 text-xs font-semibold text-green-300">
            <FaCheckCircle size={10} aria-hidden="true" />
            Approved {counts.approved}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300">
            <FaTimesCircle size={10} aria-hidden="true" />
            Rejected {counts.rejected}
          </span>
        </div>

        {events.length > 0 && (
          <Link
            href="/dashboard/organizer/add-event"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 lg:self-auto"
          >
            <FaPlus size={11} aria-hidden="true" />
            Add Event
          </Link>
        )}
      </div>

      {notice && noticeTone && (
        <div
          role="status"
          className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm leading-relaxed ${noticeTone.wrapper}`}
        >
          <noticeTone.Icon
            size={15}
            aria-hidden="true"
            className={`mt-1 shrink-0 ${noticeTone.icon}`}
          />
          <p className="min-w-0 flex-1 break-words">{notice.message}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="shrink-0 cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
          >
            <FaTimes size={11} aria-hidden="true" />
          </button>
        </div>
      )}

      {events.length === 0 ? (
        <section
          aria-labelledby="empty-events-heading"
          className="mt-5 rounded-2xl border border-white/10 bg-slate-900/40 p-8 text-center shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-12"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-500/15 to-indigo-500/15 text-pink-300">
            <FaCalendarAlt size={24} aria-hidden="true" />
          </div>
          <h2
            id="empty-events-heading"
            className="mt-5 text-xl font-bold text-white"
          >
            No events yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            Create your first event to submit it for admin approval. Once it is
            approved, it will appear in the public catalog.
          </p>
          <Link
            href="/dashboard/organizer/add-event"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
          >
            <FaPlus size={11} aria-hidden="true" />
            Add Event
          </Link>
        </section>
      ) : (
        <section
          aria-labelledby="hosted-events-heading"
          className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4 sm:px-6">
            <h2
              id="hosted-events-heading"
              className="text-base font-bold text-white"
            >
              Your Events
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {events.length} {events.length === 1 ? "event" : "events"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table
              aria-label="Managed events"
              className="w-full min-w-[900px] border-collapse text-left"
            >
              <thead>
                <tr className="border-b border-white/5 bg-slate-950/30">
                  {[
                    "Event",
                    "Date",
                    "Ticket Price",
                    "Seats Left",
                    "Status",
                    "Actions",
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
                {events.map((event) => {
                  const statusKey = String(event.status || "pending")
                    .trim()
                    .toLowerCase();
                  const isApproved = statusKey === "approved";
                  const isRejected = statusKey === "rejected";
                  const publicHref = `/events/${encodeURIComponent(event._id)}`;

                  return (
                    <tr
                      key={event._id}
                      className="border-b border-white/5 align-top transition-colors last:border-b-0 hover:bg-white/[0.025]"
                    >
                      <th scope="row" className="px-5 py-4 pl-6 font-normal">
                        <div className="flex items-center gap-3">
                          <EventThumbnail event={event} />
                          <div className="min-w-0">
                            {isApproved ? (
                              <Link
                                href={publicHref}
                                title={event.title}
                                className="line-clamp-2 max-w-[240px] break-words font-bold text-white transition-colors hover:text-pink-300 focus-visible:text-pink-300 focus-visible:outline-none"
                              >
                                {event.title}
                              </Link>
                            ) : (
                              <span
                                title={event.title}
                                className="line-clamp-2 max-w-[240px] break-words font-bold text-white"
                              >
                                {event.title}
                              </span>
                            )}
                            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-400">
                              <span>{event.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{event.location}</span>
                            </p>
                          </div>
                        </div>
                      </th>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        <time dateTime={event.date}>
                          {formatEventDate(event.date)}
                        </time>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-pink-300">
                        {formatEventPrice(event.price)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        {formatEventCapacity(event.capacity)}
                      </td>
                      <td className="px-5 py-4">
                        <EventStatusBadge status={event.status} />
                        {isRejected && event.rejectionReason && (
                          <p
                            title={event.rejectionReason}
                            className="mt-2 line-clamp-3 max-w-[190px] whitespace-normal break-words text-xs leading-relaxed text-red-300/90"
                          >
                            <span className="font-semibold text-red-200">
                              Reason:
                            </span>{" "}
                            {event.rejectionReason}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 pr-6">
                        <div className="flex flex-wrap items-center gap-2">
                          {isApproved && (
                            <Link
                              href={publicHref}
                              title={`View public page for ${event.title}`}
                              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300"
                            >
                              <FaExternalLinkAlt size={10} aria-hidden="true" />
                              View
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setDeletingEvent(null);
                              setEditingEvent(event);
                            }}
                            title={`Edit ${event.title}`}
                            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3 text-xs font-semibold text-indigo-300 transition-colors hover:border-indigo-400/40 hover:bg-indigo-500/20 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                          >
                            <FaEdit size={10} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(null);
                              setDeletingEvent(event);
                            }}
                            title={`Delete ${event.title}`}
                            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-red-500/20 bg-red-500/10 px-3 text-xs font-semibold text-red-300 transition-colors hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                          >
                            <FaTrash size={10} aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {editingEvent && (
        <EditEventModal
          key={`edit-${editingEvent._id}`}
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onUpdated={handleUpdated}
        />
      )}

      {deletingEvent && (
        <DeleteEventModal
          key={`delete-${deletingEvent._id}`}
          event={deletingEvent}
          onClose={() => setDeletingEvent(null)}
          onDeleted={handleDeleted}
          onMissing={handleMissing}
        />
      )}
    </div>
  );
}

export default function ManageEventClient({
  events = [],
  loadError = "",
}) {
  if (loadError) {
    return <ManageEventsLoadError message={loadError} />;
  }

  return <ManageEventsBoard initialEvents={events} />;
}
