"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaBars,
  FaSignOutAlt,
  FaThLarge,
  FaTimes,
} from "react-icons/fa";
import Logo from "./Logo";
import { useSession } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/authRedirect";
import { useSignOut } from "@/hooks/useSignOut";
import { getUserInitials } from "@/utils/userDisplay";

const linkBaseClass =
  "rounded-lg px-1 py-1 text-sm font-medium transition-colors";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const { signOut, isSigningOut } = useSignOut();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const user = session?.user || null;
  const role = user?.role || "attendee";
  const dashboardHref = getDashboardPath(role);
  const roleTextClass =
    role === "admin"
      ? "text-yellow-400"
      : role === "organizer"
        ? "text-indigo-400"
        : "text-pink-400";

  const navLinks = [
    {
      key: "home",
      href: "/",
      label: "Home",
      isActive: pathname === "/",
    },
    {
      key: "events",
      href: "/events",
      label: "Browse Events",
      isActive: pathname.startsWith("/events"),
    },
  ];

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    closeMenus();
    await signOut();
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/65 px-4 py-3.5 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              aria-current={link.isActive ? "page" : undefined}
              className={`${linkBaseClass} ${
                link.isActive
                  ? "font-semibold text-pink-500"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href={dashboardHref}
              aria-current={
                pathname.startsWith("/dashboard") ? "page" : undefined
              }
              className={`${linkBaseClass} ${
                pathname.startsWith("/dashboard")
                  ? "font-semibold text-pink-500"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Dashboard
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {isPending ? (
            <span
              aria-hidden="true"
              className="h-9 w-9 animate-pulse rounded-full border border-white/5 bg-white/5"
            />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen((open) => !open);
                  setMobileMenuOpen(false);
                }}
                aria-label="Open account menu"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                className="flex cursor-pointer items-center rounded-full outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-pink-500/70"
              >
                {user.image ? (
                  <Image
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full border border-pink-500 object-cover shadow-md shadow-pink-500/10"
                    src={user.image}
                    alt=""
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-pink-500 bg-pink-500/15 text-xs font-bold text-pink-300 shadow-md shadow-pink-500/10">
                    {getUserInitials(user)}
                  </span>
                )}
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-3 w-56 rounded-2xl border border-white/10 bg-slate-900/95 py-2 shadow-2xl backdrop-blur-xl"
                >
                  <div className="mb-1.5 cursor-default border-b border-white/5 px-4 py-2.5">
                    <p
                      className={`text-[10px] font-bold uppercase tracking-wider ${roleTextClass}`}
                    >
                      {role} Account
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-white">
                      {user.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href={dashboardHref}
                    role="menuitem"
                    onClick={closeMenus}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <FaThLarge className="shrink-0 text-sm text-slate-400" />
                    <span>My Dashboard</span>
                  </Link>

                  <div className="my-1.5 border-t border-white/5" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/5 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FaSignOutAlt className="shrink-0 text-sm text-red-400" />
                    <span>{isSigningOut ? "Logging Out..." : "Log Out"}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex sm:gap-3">
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-xl px-4 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-4 text-xs font-semibold text-white shadow-lg shadow-pink-500/10 transition-shadow hover:shadow-pink-500/20"
              >
                Sign Up
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((open) => !open);
              setDropdownOpen(false);
            }}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 md:hidden"
          >
            {mobileMenuOpen ? <FaTimes size={14} /> : <FaBars size={14} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-white/10 bg-slate-950/95 shadow-2xl backdrop-blur-xl md:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {navLinks.map((link) => (
              <Link
                key={link.key}
                href={link.href}
                onClick={closeMenus}
                aria-current={link.isActive ? "page" : undefined}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  link.isActive
                    ? "bg-pink-500/10 text-pink-400"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {isPending ? (
              <div className="mt-2 h-10 animate-pulse rounded-xl bg-white/5" />
            ) : user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={closeMenus}
                  aria-current={
                    pathname.startsWith("/dashboard") ? "page" : undefined
                  }
                  className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                    pathname.startsWith("/dashboard")
                      ? "bg-pink-500/10 text-pink-400"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/5 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSigningOut ? "Logging Out..." : "Log Out"}
                </button>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-white/5 pt-3">
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-white/10 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/5"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenus}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 text-sm font-semibold text-white shadow-lg shadow-pink-500/10"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
