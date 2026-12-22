"use client";

import DashboardSideBar from "@/components/DashboardSidebar";
import Logo from "@/components/Logo";
import { useState } from "react";
import { FaBars } from "react-icons/fa";

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#080c16]">
      <div className="flex min-h-screen">
        <DashboardSideBar
          id="dashboard-sidebar"
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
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
