"use client";

import Link from "next/link";
import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({ error, unstable_retry }) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased dark">
      <head>
        <title>Something went wrong | Tixora</title>
      </head>
      <body className="min-h-full bg-[#080c16] text-[#f3f4f6]">
        <main className="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-2xl font-black text-red-400">
            !
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Something went wrong
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            Tixora ran into an unexpected problem. Please try again or return
            to the home page.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => unstable_retry?.()}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/10"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 px-6 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
            >
              Back to Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
