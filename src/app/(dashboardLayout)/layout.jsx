"use client";

import DashboardSideBar from "@/components/DashboardSidebar";
import Logo from "@/components/Logo";
import {
  getFocusableElements,
  trapDialogFocus,
} from "@/hooks/useDialogBehavior";
import { useEffect, useRef, useState } from "react";
import { FaBars } from "react-icons/fa";

const isMobileViewport = () =>
  window.matchMedia("(max-width: 767px)").matches;

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const aside = sidebarRef.current;
    if (!aside || !isMobileViewport()) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";

    let frame = 0;
    const focusDrawer = () => {
      const closeButton = aside.querySelector(
        'button[aria-label="Close dashboard navigation"]'
      );
      const target = closeButton || getFocusableElements(aside)[0];
      if (!target) return;

      const isVisible =
        target.getClientRects().length > 0 &&
        window.getComputedStyle(target).visibility !== "hidden";
      if (!isVisible) {
        frame = window.requestAnimationFrame(focusDrawer);
        return;
      }

      target.focus({ preventScroll: true });
    };
    frame = window.requestAnimationFrame(focusDrawer);

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      if (
        previouslyFocused instanceof HTMLElement &&
        previouslyFocused.isConnected
      ) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [sidebarOpen]);

  const handleSidebarKeyDown = (event) => {
    if (!sidebarOpen || !isMobileViewport()) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setSidebarOpen(false);
      return;
    }

    trapDialogFocus(event);
  };

  return (
    <div className="min-h-screen bg-[#080c16]">
      <div className="flex min-h-screen">
        <DashboardSideBar
          id="dashboard-sidebar"
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          asideRef={sidebarRef}
          onKeyDown={handleSidebarKeyDown}
        />

        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close dashboard navigation overlay"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-black/60 backdrop-blur-sm md:hidden"
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="sticky top-0 z-30 flex items-center gap-4 border-b border-white/5 bg-slate-950/85 px-4 py-3 backdrop-blur-xl md:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard navigation"
              aria-controls="dashboard-sidebar"
              aria-expanded={sidebarOpen}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/10"
            >
              <FaBars size={14} />
            </button>
            <Logo />
          </div>

          <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
