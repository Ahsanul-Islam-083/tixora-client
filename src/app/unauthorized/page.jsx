import Logo from "@/components/Logo";
import SignOutButton from "@/components/SignOutButton";
import { getUser } from "@/lib/api/session";
import { getDashboardPath } from "@/lib/authRedirect";
import Link from "next/link";
import { FaBan, FaHome, FaLock, FaSignInAlt } from "react-icons/fa";

export const metadata = {
  title: "Access Restricted | Tixora",
  description: "You do not have permission to view this Tixora page.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Unauthorized({ searchParams }) {
  const params = await searchParams;
  const user = await getUser();
  const isBlocked = params?.reason === "blocked" || Boolean(user?.isBlocked);
  const dashboardHref =
    user && !user.isBlocked ? getDashboardPath(user.role) : null;

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-6 py-16">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500/10 blur-[110px]" />

      <div className="w-full max-w-lg text-center">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div
          className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border ${
            isBlocked
              ? "border-red-500/20 bg-red-500/10 text-red-400"
              : "border-pink-500/20 bg-pink-500/10 text-pink-400"
          }`}
        >
          {isBlocked ? <FaBan size={28} /> : <FaLock size={26} />}
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">
          {isBlocked ? "Account Blocked" : "Access Restricted"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
          {isBlocked
            ? "Your account has been blocked by an administrator. Sign out and contact Tixora support if you believe this is a mistake."
            : "You do not have permission to view this page with your current account role."}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {dashboardHref && (
            <Link
              href={dashboardHref}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/10 transition-shadow hover:shadow-pink-500/20"
            >
              Go to My Dashboard
            </Link>
          )}
          {!user && (
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/10 transition-shadow hover:shadow-pink-500/20"
            >
              <FaSignInAlt size={12} />
              Sign In
            </Link>
          )}
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-6 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/5"
          >
            <FaHome size={12} />
            Back to Home
          </Link>
        </div>

        {user && (
          <div className="mt-5 flex justify-center">
            <SignOutButton className="inline-flex h-10 items-center justify-center rounded-xl px-5 text-xs font-semibold text-slate-400 transition-colors hover:bg-white/5 hover:text-white" />
          </div>
        )}
      </div>
    </div>
  );
}
