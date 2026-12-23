import Link from "next/link";
import {
  FaChevronRight,
  FaExclamationTriangle,
  FaRegCalendarTimes,
} from "react-icons/fa";
import EventCard from "./EventCard";

export default function FeaturedEvents({
  events = [],
  unavailable = false,
}) {
  return (
    <section
      id="featured-events"
      aria-labelledby="featured-events-heading"
      className="mx-auto w-full max-w-7xl px-6 py-20 sm:py-24"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-400">
            Curated for you
          </p>
          <h2
            id="featured-events-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl"
          >
            Upcoming Featured Events
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
            Hand-picked upcoming experiences from vetted organizers. Find a
            seat before the best ones sell out.
          </p>
        </div>
        <Link
          href="/events"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-pink-400 transition-colors hover:text-pink-300"
        >
          View all events
          <FaChevronRight size={10} aria-hidden="true" />
        </Link>
      </div>

      {unavailable ? (
        <div
          role="status"
          className="flex flex-col items-center rounded-3xl border border-amber-500/20 bg-amber-500/[0.04] px-6 py-16 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
            <FaExclamationTriangle size={22} aria-hidden="true" />
          </div>
          <h3 className="mt-5 text-xl font-bold text-white">
            Featured events are temporarily unavailable
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            We couldn&apos;t load the latest events right now. Refresh the page
            or browse the full catalog in a moment.
          </p>
          <Link
            href="/events"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
          >
            Browse events
          </Link>
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-slate-900/40 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
            <FaRegCalendarTimes size={22} aria-hidden="true" />
          </div>
          <h3 className="mt-5 text-xl font-bold text-white">
            No upcoming events just yet
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            New experiences are added as organizers submit them for review.
            Check back soon, or host the first event your community is waiting
            for.
          </p>
          <Link
            href="/register?role=organizer"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30"
          >
            Become an organizer
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {events.map((event, index) => (
            <EventCard key={event?._id || index} event={event} />
          ))}
        </div>
      )}
    </section>
  );
}
