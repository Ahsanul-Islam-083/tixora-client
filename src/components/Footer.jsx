import Link from "next/link";
import { FaLock } from "react-icons/fa";
import Logo from "./Logo";

const EXPLORE_LINKS = [
  { href: "/events", label: "All Events" },
  { href: "/events?category=Music", label: "Music" },
  { href: "/events?category=Tech", label: "Tech" },
  { href: "/events?category=Business", label: "Business" },
  { href: "/events?category=Food", label: "Food" },
];

const ORGANIZER_LINKS = [
  { href: "/register?role=organizer", label: "Become an Organizer" },
  {
    href: "/login?redirect=%2Fdashboard%2Forganizer",
    label: "Organizer Sign In",
  },
  {
    href: "/login?redirect=%2Fdashboard%2Fattendee",
    label: "Attendee Sign In",
  },
];

const PLATFORM_LINKS = [
  { href: "/#featured-events", label: "Featured Events" },
  { href: "/#why-tixora", label: "Why Tixora" },
  { href: "/#top-organizers", label: "Top Organizers" },
  { href: "/register", label: "Create an Account" },
];

const linkClass =
  "text-sm text-slate-400 transition-colors hover:text-white";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/5 bg-slate-950/80 pb-10 pt-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            Tixora connects passionate organizers with eager attendees through
            curated events, secure checkout, and clear dashboards for every
            role.
          </p>
          <p className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
            <FaLock size={10} aria-hidden="true" className="text-pink-400" />
            Payments secured by Stripe Checkout
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
            Explore Events
          </h3>
          <ul className="space-y-2.5">
            {EXPLORE_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
            For Organizers
          </h3>
          <ul className="space-y-2.5">
            {ORGANIZER_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
            Platform
          </h3>
          <ul className="space-y-2.5">
            {PLATFORM_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-7xl border-t border-white/5 px-6 pt-8 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Tixora. All rights reserved.</p>
      </div>
    </footer>
  );
}
