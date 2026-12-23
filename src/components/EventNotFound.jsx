import Link from "next/link";
import { FaArrowLeft, FaCalendarTimes, FaHome } from "react-icons/fa";

export default function EventNotFound() {
  return (
    <div className="flex min-h-[65vh] w-full flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
        <FaCalendarTimes size={28} aria-hidden="true" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-400">
        404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        Event Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
        This event does not exist, is no longer approved, or may have been
        removed. Explore other upcoming experiences on Tixora instead.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/events"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/10 transition-shadow hover:shadow-pink-500/20"
        >
          <FaArrowLeft size={12} aria-hidden="true" />
          Browse Events
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-6 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
        >
          <FaHome size={12} aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
