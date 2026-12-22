"use client";

import Link from "next/link";
import { useEffect } from "react";
import { FaExclamationTriangle, FaHome, FaRedo } from "react-icons/fa";

export default function RouteError({ error, unstable_retry }) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
        <FaExclamationTriangle size={28} />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight text-white">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
        We could not load this page right now. Please try again, or head back
        home while we get things sorted.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => unstable_retry?.()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/10 transition-shadow hover:shadow-pink-500/20"
        >
          <FaRedo size={12} />
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-6 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
        >
          <FaHome size={13} />
          Back to Home
        </Link>
      </div>

      {error?.digest && (
        <p className="mt-8 text-[11px] text-slate-600">
          Error reference: {error.digest}
        </p>
      )}
    </div>
  );
}
