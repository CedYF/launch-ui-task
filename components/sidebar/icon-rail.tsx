"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronsRight,
  Images,
  LayoutList,
  Lightbulb,
  MessageCircle,
  Moon,
  Paintbrush,
  PieChart,
  Plug,
  Rocket,
  Search,
  Settings,
  Sparkles,
  Sun,
  UserPlus,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/primitives";
import { MOCK_CURRENT_USER, MOCK_WORKSPACE } from "@/lib/mock/data";
import { cn } from "@/lib/utils";
import { useSidebarShell } from "./sidebar-context";

interface RailItem {
  id: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
  dividerBefore?: boolean;
}

const MAIN_RAIL_ITEMS: RailItem[] = [
  { id: "launch", label: "Launch", icon: Rocket, active: true },
  { id: "manage", label: "Manage", icon: LayoutList },
  { id: "assets", label: "Assets", icon: Images },
  { id: "insights", label: "Insights", icon: PieChart },
  { id: "ad-library", label: "Ad Library", icon: Lightbulb, dividerBefore: true },
  { id: "create", label: "Create", icon: Paintbrush },
  { id: "comments", label: "Comments", icon: MessageCircle },
  { id: "automate", label: "Automate", icon: Zap },
  { id: "chat", label: "AI Chat", icon: Sparkles },
];

const RAIL_ITEM_CLASS =
  "relative flex w-full cursor-pointer flex-col items-center justify-center gap-[4px] rounded-[10px] py-1.5 no-underline transition-[color,background-color,transform] duration-150 active:scale-[0.96]";

export function IconRail() {
  const { detailOpen, setDetailOpen, theme, toggleTheme, openOutOfScopeModal } = useSidebarShell();

  const handleNavClick = (label: string) => {
    openOutOfScopeModal(label);
  };

  return (
    <TooltipProvider delayDuration={120}>
      <aside
        aria-label="Primary navigation"
        className="fixed inset-y-0 left-0 z-40 hidden w-16 flex-col border-r border-white/[0.06] bg-sidebar md:flex"
      >
        {/* Top workspace badge */}
        <div className="flex h-14 shrink-0 flex-col items-center justify-center px-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() =>
                  toast.info(`${MOCK_WORKSPACE.name} · ${MOCK_WORKSPACE.plan} plan`, {
                    description: `${MOCK_WORKSPACE.teamCount} team members · 3 connected ad accounts`,
                  })
                }
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 text-xs font-bold tracking-tight text-white shadow-sm ring-1 ring-white/15 transition-transform hover:scale-[1.03]"
              >
                NG
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Switch workspace · {MOCK_WORKSPACE.name}</TooltipContent>
          </Tooltip>
        </div>

        {/* Main navigation items */}
        <nav className="flex flex-1 flex-col items-center gap-0.5 overflow-y-auto px-1.5 pt-0.5 [scrollbar-width:none]">
          {MAIN_RAIL_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <React.Fragment key={item.id}>
                {item.dividerBefore && <div className="my-1.5 h-px w-8 shrink-0 bg-white/[0.08]" />}
                <Tooltip>
                  <TooltipTrigger asChild>
                    {item.active ? (
                      <Link
                        href="/launch"
                        onClick={() => {
                          if (!detailOpen) setDetailOpen(true);
                        }}
                        className={cn(
                          RAIL_ITEM_CLASS,
                          "bg-[rgba(59,130,246,0.18)] text-sidebar-foreground",
                        )}
                      >
                        <Icon className="size-[18px] [stroke-width:1.75]" />
                        <span className="text-[9.5px] font-medium leading-none tracking-[0.01em]">{item.label}</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleNavClick(item.label)}
                        className={cn(
                          RAIL_ITEM_CLASS,
                          "text-sidebar-rail-foreground hover:bg-white/[0.06] hover:text-sidebar-foreground",
                        )}
                      >
                        <Icon className="size-[18px] [stroke-width:1.65]" />
                        <span className="text-[9.5px] font-medium leading-none tracking-[0.01em]">{item.label}</span>
                      </button>
                    )}
                  </TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              </React.Fragment>
            );
          })}
        </nav>

        {/* Bottom utility icons */}
        <div className="flex shrink-0 flex-col items-center gap-0.5 border-t border-white/[0.08] px-1.5 py-2">
          {!detailOpen && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setDetailOpen(true)}
                  aria-label="Expand Launch panel"
                  className="mb-1 flex size-8 cursor-pointer items-center justify-center rounded-lg text-sidebar-rail-foreground transition-colors hover:bg-white/[0.08] hover:text-sidebar-foreground"
                >
                  <ChevronsRight className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Expand sidebar</TooltipContent>
            </Tooltip>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => openOutOfScopeModal("Global Search")}
                aria-label="Search"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-sidebar-rail-foreground transition-colors hover:bg-white/[0.06] hover:text-sidebar-foreground"
              >
                <Search className="size-[17px]" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Search</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => handleNavClick("Connect")}
                className={cn(
                  RAIL_ITEM_CLASS,
                  "text-sidebar-rail-foreground hover:bg-white/[0.06] hover:text-sidebar-foreground",
                )}
              >
                <Plug className="size-[17px] [stroke-width:1.65]" />
                <span className="text-[9.5px] font-medium leading-none">Connect</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Connect</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => handleNavClick("Invite")}
                className={cn(
                  RAIL_ITEM_CLASS,
                  "text-sidebar-rail-foreground hover:bg-white/[0.06] hover:text-sidebar-foreground",
                )}
              >
                <UserPlus className="size-[17px] [stroke-width:1.65]" />
                <span className="text-[9.5px] font-medium leading-none">Invite</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Invite team</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => handleNavClick("Settings")}
                className={cn(
                  RAIL_ITEM_CLASS,
                  "text-sidebar-rail-foreground hover:bg-white/[0.06] hover:text-sidebar-foreground",
                )}
              >
                <Settings className="size-[17px] [stroke-width:1.65]" />
                <span className="text-[9.5px] font-medium leading-none">Settings</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Settings</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Account and theme"
                className="mt-1 flex size-8 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-slate-600 to-slate-800 text-[11px] font-semibold text-white ring-1 ring-white/20 transition-transform hover:scale-105"
              >
                {MOCK_CURRENT_USER.initials}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <div className="flex items-center gap-1.5">
                {theme === "light" ? <Moon className="size-3" /> : <Sun className="size-3" />}
                <span>
                  {MOCK_CURRENT_USER.name} · Click to toggle {theme === "light" ? "dark" : "light"} mode
                </span>
              </div>
            </TooltipContent>
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  );
}
