import Logo from "@/components/Logo";
import Link from "next/link";
import { FaArrowLeft, FaCompass } from "react-icons/fa";

export const metadata = {
  title: "Page Not Found | Tixora",
  description: "The page you are looking for could not be found on Tixora.",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-[75vh] w-full flex-grow items-center justify-center overflow-hidden px-6 py-16">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500/10 blur-[110px]" />

      <div className="w-full max-w-lg text-center">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
          <FaCompass size={28} />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-400">
          404
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white">
          Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
          The page you are looking for does not exist or may have moved.
          Explore upcoming events instead.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/10 transition-shadow hover:shadow-pink-500/20"
          >
            <FaArrowLeft size={12} />
            Back to Home
          </Link>
          <Link
            href="/events"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 px-6 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
          >
            Browse Events
          </Link>
        </div>
      </div>
    </div>
  );
}
