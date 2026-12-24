"use client";

import {
  FaCheckCircle,
  FaClock,
  FaTicketAlt,
  FaTimesCircle,
} from "react-icons/fa";
import { formatAttendeeBookingStatus } from "@/utils/attendeeBookings";

const STATUS_TONES = {
  pending: {
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    icon: FaClock,
  },
  paid: {
    badge: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
    icon: FaTicketAlt,
  },
  completed: {
    badge: "border-green-500/20 bg-green-500/10 text-green-300",
    icon: FaCheckCircle,
  },
  cancelled: {
    badge: "border-red-500/20 bg-red-500/10 text-red-300",
    icon: FaTimesCircle,
  },
};

export default function AttendeeBookingStatusBadge({ status }) {
  const key = typeof status === "string" ? status.trim().toLowerCase() : "pending";
  const tone = STATUS_TONES[key] || STATUS_TONES.pending;
  const Icon = tone.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tone.badge}`}
    >
      <Icon size={10} aria-hidden="true" />
      {formatAttendeeBookingStatus(status)}
    </span>
  );
}
