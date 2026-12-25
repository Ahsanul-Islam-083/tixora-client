"use client";

import Logo from "@/components/Logo";
import { useSignOut } from "@/hooks/useSignOut";
import { useSession } from "@/lib/auth-client";
import { getUserInitials } from "@/utils/userDisplay";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaBuilding,
  FaCalendarAlt,
  FaHistory,
  FaHome,
  FaPlus,
  FaSignOutAlt,
  FaThLarge,
  FaTicketAlt,
  FaTimes,
  FaUserCircle,
  FaUsers,
  FaUserShield,
} from "react-icons/fa";

const ORGANIZER_MENU = [
  {
    key: "overview",
    label: "Overview",
    icon: FaUsers,
    href: "/dashboard/organizer",
  },
  {
    key: "organization",
    label: "Organization",
    icon: FaBuilding,
    href: "/dashboard/organizer/organization",
  },
  {
    key: "add-event",
    label: "Add Event",
    icon: FaPlus,
    href: "/dashboard/organizer/add-event",
  },
  {
    key: "manage-events",
    label: "Manage Events",
    icon: FaCalendarAlt,
    href: "/dashboard/organizer/manage-events",
  },
  {
    key: "attendees",
    label: "Attendees",
    icon: FaUsers,
    href: "/dashboard/organizer/attendees",
  },
];

const ATTENDEE_MENU = [
  {
    key: "overview",
    label: "Overview",
    icon: FaUserCircle,
    href: "/dashboard/attendee",
  },
  {
    key: "tickets",
    label: "My Tickets",
    icon: FaTicketAlt,
    href: "/dashboard/attendee/tickets",
  },
  {
    key: "payments",
    label: "Payments",
    icon: FaHistory,
    href: "/dashboard/attendee/payments",
  },
];

const ADMIN_MENU = [
  {
    key: "overview",
    label: "Overview",
    icon: FaThLarge,
    href: "/dashboard/admin",
  },
  {
    key: "users",
    label: "Users",
    icon: FaUserShield,
    href: "/dashboard/admin/users",
  },
  {
    key: "events",
    label: "Approve Events",
    icon: FaCalendarAlt,
    href: "/dashboard/admin/events",
  },
  {
    key: "bookings",
    label: "Bookings",
    icon: FaTicketAlt,
    href: "/dashboard/admin/bookings",
  },
  {
    key: "payments",
    label: "Payments",
    icon: FaHistory,
    href: "/dashboard/admin/payments",
  },
];

const MENU_BY_ROLE = {
  organizer: ORGANIZER_MENU,
  attendee: ATTENDEE_MENU,
  admin: ADMIN_MENU,
};

const DashboardSideBar = ({
  id = "dashboard-sidebar",
  isOpen = false,
  onClose,
  asideRef,
  onKeyDown,
}) => {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const { signOut, isSigningOut } = useSignOut();

  const user = session?.user || null;
  const role = user?.role || null;
  const menuItems = role ? MENU_BY_ROLE[role] || [] : [];

  const isActive = (href) => {
    const roleRoot = role ? `/dashboard/${role}` : null;

    if (href === roleRoot) {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = async () => {
    onClose?.();
    await signOut();
  };

  return (
    <aside
      id={id}
      ref={asideRef}
      onKeyDown={onKeyDown}
      aria-label="Dashboard navigation"
      className={`fixed inset-y-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-white/5 transition-[transform,visibility] duration-200 md:sticky md:top-0 md:z-40 md:visible md:translate-x-0 ${
        isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
      }`}
    >
      <div className="flex h-full flex-col bg-slate-950/95 backdrop-blur-xl md:bg-slate-950/80">
        <div className="flex items-center justify-between border-b border-white/5 px-6 py-5">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dashboard navigation"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 md:hidden"
          >
            <FaTimes size={12} />
          </button>
        </div>

        <div className="border-b border-white/5 px-6 py-5">
          <div className="flex items-center gap-3">
            {isPending ? (
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full border-2 border-white/10 bg-white/5" />
            ) : user?.image ? (
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-pink-500/60">
                <Image
                  width={40}
                  height={40}
                  src={user.image}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-pink-500/60 bg-pink-500/10 text-xs font-bold text-pink-300">
                {getUserInitials(user)}
              </div>
            )}
            <div className="min-w-0 overflow-hidden">
              {isPending ? (
                <>
                  <div className="h-3.5 w-24 animate-pulse rounded bg-white/10" />
                  <div className="mt-1.5 h-2.5 w-14 animate-pulse rounded bg-white/5" />
                </>
              ) : (
                <>
                  <p className="truncate text-sm font-bold leading-tight text-white">
                    {user?.name || "Account"}
                  </p>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      role === "admin"
                        ? "text-yellow-400"
                        : role === "organizer"
                          ? "text-indigo-400"
                          : "text-pink-400"
                    }`}
                  >
                    {role || "member"}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <nav
          aria-label="Dashboard sections"
          className="flex-grow space-y-1 overflow-y-auto px-3 py-4"
        >
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-600">
            Navigation
          </p>
          {isPending
            ? Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="mx-3 my-2 h-9 animate-pulse rounded-xl bg-white/5"
                />
              ))
            : menuItems.map(({ key, label, icon: Icon, href }) => {
                const active = isActive(href);

                return (
                  <Link
                    key={key}
                    href={href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all duration-150 ${
                      active
                        ? "bg-pink-500/10 text-white"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        active
                          ? "bg-pink-500/15 text-pink-400"
                          : "bg-white/5 text-slate-400 group-hover:text-slate-200"
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    <span>{label}</span>
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-pink-400" />
                    )}
                  </Link>
                );
              })}
        </nav>

        <div className="space-y-1 border-t border-white/5 px-3 py-4">
          <Link
            href="/"
            onClick={onClose}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400 transition-all duration-150 hover:bg-white/5 hover:text-white"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
              <FaHome size={13} />
            </span>
            Back to Site
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-400 transition-all duration-150 hover:bg-red-500/5 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
              <FaSignOutAlt size={13} />
            </span>
            {isSigningOut ? "Signing Out..." : "Sign Out"}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default DashboardSideBar;
