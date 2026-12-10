"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  ChevronsLeft,
  Files,
  History,
  Megaphone,
  Rocket,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { MOCK_WORKSPACE } from "@/lib/mock/data";
import { cn } from "@/lib/utils";
import { useSidebarShell } from "./sidebar-context";

const LAUNCH_NAV_ITEMS = [
  { id: "ad-launcher", title: "Ad Launcher", href: "/launch", icon: Rocket, active: true },
  { id: "templates", title: "Templates", href: "#templates", icon: Files, active: false },
  { id: "activity", title: "Activity", href: "#recent-launches", icon: History, active: false },
  { id: "organic", title: "Organic", href: "#organic", icon: Megaphone, active: false },
] as const;

export function DetailSidebar() {
  const { detailOpen, toggleDetail, openOutOfScopeModal } = useSidebarShell();

  if (!detailOpen) {
    return null;
  }

  const handleNavAction = (item: (typeof LAUNCH_NAV_ITEMS)[number], e: React.MouseEvent) => {
    if (item.id === "ad-launcher") return;
    e.preventDefault();
    if (item.id === "activity") {
      document.getElementById("recent-launches")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    openOutOfScopeModal(item.title);
  };

  return (
    <>
      <div className="hidden w-[196px] shrink-0 md:block" />

      <aside
        aria-label="Launch section navigation"
        className="fixed inset-y-0 left-16 z-30 hidden w-[196px] flex-col border-r border-white/[0.06] bg-sidebar-panel text-sidebar-foreground md:flex"
      >
        {/* Header: Launch + Search, Bell, Collapse */}
        <div className="flex h-12 shrink-0 items-center justify-between px-3.5 pt-1">
          <span className="text-[14px] font-semibold tracking-[-0.01em] text-sidebar-foreground">Launch</span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => openOutOfScopeModal("Global Search")}
              aria-label="Search workspace"
              className="flex size-7 cursor-pointer items-center justify-center rounded-control text-sidebar-subtle transition-colors hover:bg-white/[0.08] hover:text-sidebar-foreground"
            >
              <Search className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toast.info("All launch notifications are up to date")}
              aria-label="Notifications"
              className="flex size-7 cursor-pointer items-center justify-center rounded-control text-sidebar-subtle transition-colors hover:bg-white/[0.08] hover:text-sidebar-foreground"
            >
              <Bell className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleDetail}
              aria-label="Collapse sidebar"
              className="flex size-7 cursor-pointer items-center justify-center rounded-control text-sidebar-subtle transition-colors hover:bg-white/[0.08] hover:text-sidebar-foreground"
            >
              <ChevronsLeft className="size-4" />
            </button>
          </div>
        </div>

        {/* Exact UserStatisticsCard layout (flat on panel, no box border) */}
        <div className="mb-3 mt-1 px-2.5">
          <div className="h-[88px] px-1.5 py-0">
            <div className="flex min-h-4 items-center justify-between gap-1 text-left">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/[0.08] px-1.5 text-[10px] font-semibold leading-4 text-sidebar-foreground/90">
                <span aria-hidden="true">🏆</span>
                Top 4%
              </span>
              <span className="shrink-0 whitespace-nowrap text-[10px] font-normal leading-4 text-sidebar-subtle">
                Last 30 days
              </span>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1">
              <div className="flex min-w-0 flex-col items-center">
                <div className="mb-1 flex size-6 items-center justify-center text-[15px]" aria-hidden="true">
                  🚀
                </div>
                <div className="whitespace-nowrap text-[15px] font-medium leading-5 tracking-[-0.02em] tabular-nums text-sidebar-foreground">
                  {MOCK_WORKSPACE.adsLaunchedThisMonth.toLocaleString()}
                </div>
                <div className="text-[10px] leading-4 text-sidebar-subtle">Ads</div>
              </div>
              <div className="flex min-w-0 flex-col items-center">
                <div className="mb-1 flex size-6 items-center justify-center text-[15px]" aria-hidden="true">
                  📦
                </div>
                <div className="whitespace-nowrap text-[15px] font-medium leading-5 tracking-[-0.02em] tabular-nums text-sidebar-foreground">
                  412
                </div>
                <div className="text-[10px] leading-4 text-sidebar-subtle">Batches</div>
              </div>
              <div className="flex min-w-0 flex-col items-center">
                <div className="mb-1 flex size-6 items-center justify-center text-[15px]" aria-hidden="true">
                  ⏱️
                </div>
                <div className="whitespace-nowrap text-[15px] font-medium leading-5 tracking-[-0.02em] tabular-nums text-sidebar-foreground">
                  146h
                </div>
                <div className="text-[10px] leading-4 text-sidebar-subtle">Saved</div>
              </div>
            </div>
          </div>
        </div>

        {/* Launch sub-navigation */}
        <nav className="flex flex-col gap-0.5 px-2.5 pt-1">
          {LAUNCH_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavAction(item, e)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] no-underline transition-colors",
                  item.active
                    ? "bg-white/[0.11] font-medium text-sidebar-foreground shadow-2xs"
                    : "text-sidebar-muted hover:bg-white/[0.06] hover:text-sidebar-foreground",
                )}
              >
                <Icon className="size-4 shrink-0 opacity-85" />
                <span className="truncate">{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
