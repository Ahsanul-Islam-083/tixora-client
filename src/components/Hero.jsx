import Link from "next/link";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaSearch,
  FaShieldAlt,
  FaTicketAlt,
} from "react-icons/fa";

const HIGHLIGHTS = [
  {
    icon: FaShieldAlt,
    label: "Admin-vetted events",
  },
  {
    icon: FaTicketAlt,
    label: "Secure Stripe checkout",
  },
  {
    icon: FaCalendarCheck,
    label: "Live organizer dashboards",
  },
];

const QUICK_LINKS = ["Music", "Tech", "Business", "Food"];

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/5">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/35 via-[#080c16] to-[#080c16]"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-0 -z-10 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-pink-500/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="absolute -left-24 top-1/3 -z-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-[100px]"
      />

      <div className="mx-auto max-w-7xl px-6 pb-20 pt-20 sm:pt-24 lg:pb-28 lg:pt-32">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-500/25 bg-pink-500/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pink-300">
            <FaTicketAlt size={11} aria-hidden="true" />
            Premium event discovery
          </span>

          <h1 className="mt-7 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Find your next{" "}
            <span className="bg-gradient-to-r from-pink-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
              unforgettable event
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Discover concerts, conferences, festivals, and local experiences
            from trusted organizers. Book your seat securely in minutes, or
            bring your own event to life on Tixora.
          </p>

          <form
            action="/events"
            method="get"
            role="search"
            className="mx-auto mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl border border-white/10 bg-slate-950/70 p-2 shadow-2xl shadow-black/30 backdrop-blur-xl sm:flex-row sm:items-center"
          >
            <label htmlFor="hero-event-search" className="sr-only">
              Search events
            </label>
            <div className="relative flex-1">
              <FaSearch
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-pink-400"
              />
              <input
                id="hero-event-search"
                name="search"
                type="search"
                maxLength={100}
                placeholder="Search events, artists, or categories"
                className="h-12 w-full rounded-xl border border-transparent bg-transparent pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-pink-500/40 focus:bg-slate-900/60 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"
            >
              Find Events
              <FaArrowRight size={11} aria-hidden="true" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span>Popular:</span>
            {QUICK_LINKS.map((category) => (
              <Link
                key={category}
                href={`/events?category=${encodeURIComponent(category)}`}
                className="rounded-full border border-white/10 px-3 py-1 font-medium text-slate-300 transition-colors hover:border-pink-500/40 hover:text-pink-300"
              >
                {category}
              </Link>
            ))}
          </div>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/events"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-7 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition-shadow hover:shadow-pink-500/35 sm:w-auto"
            >
              Explore All Events
              <FaArrowRight size={11} aria-hidden="true" />
            </Link>
            <Link
              href="/register?role=organizer"
              className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-7 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white sm:w-auto"
            >
              Host an Event
            </Link>
          </div>

          <ul className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-slate-400">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2">
                <Icon size={12} aria-hidden="true" className="text-pink-400" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
