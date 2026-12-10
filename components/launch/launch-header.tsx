"use client";

import * as React from "react";
import {
  Check,
  ChevronsUpDown,
  LayoutGrid,
  Plus,
  Settings,
  Table2,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/primitives";
import type { LaunchViewMode, MockAdAccount, MockProfile } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

interface LaunchHeaderProps {
  accounts: MockAdAccount[];
  selectedAccount: MockAdAccount;
  onSelectAccount: (accountId: string) => void;
  profiles: MockProfile[];
  selectedPageId: string;
  selectedInstagramId?: string;
  onSelectPage: (id: string) => void;
  onSelectInstagram: (id: string) => void;
  viewMode: LaunchViewMode;
  onChangeViewMode: (mode: LaunchViewMode) => void;
  onOpenLoadMedia: () => void;
  onOpenAccountSettings: () => void;
  canUndo: boolean;
  onUndo: () => void;
}

function MetaInfinityGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5.2 15.8c-1.5 0-2.7-1.5-2.7-3.6 0-2.7 1.7-5 3.8-5 1.8 0 3.1 1.4 4.5 3.6l1.2 1.9 1.2-1.9c1.4-2.2 2.7-3.6 4.5-3.6 2.1 0 3.8 2.3 3.8 5 0 2.1-1.2 3.6-2.7 3.6-1.4 0-2.4-.9-3.9-3.2L12 8.9l-2.9 3.7c-1.5 2.3-2.5 3.2-3.9 3.2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LaunchHeader({
  accounts,
  selectedAccount,
  onSelectAccount,
  profiles,
  selectedPageId,
  selectedInstagramId,
  onSelectPage,
  onSelectInstagram,
  viewMode,
  onChangeViewMode,
  onOpenLoadMedia,
  onOpenAccountSettings,
  canUndo,
  onUndo,
}: LaunchHeaderProps) {
  const isMeta = selectedAccount.platform === "meta";
  const pageOptions = profiles.filter((p) => (isMeta ? p.platform === "facebook" : p.platform === "tiktok"));
  const igOptions = profiles.filter((p) => p.platform === "instagram");
  const currentPage = pageOptions.find((p) => p.id === selectedPageId) ?? pageOptions[0];
  const currentIg = igOptions.find((p) => p.id === selectedInstagramId) ?? igOptions[0];

  return (
    <header id="launch-header" className="flex shrink-0 flex-col bg-canvas">
      {/* Align header to the 2-column grid in Gallery mode; use a single space-between row in Table mode. */}
      <div
        className={cn(
          "flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 md:h-14 md:px-4 md:py-0",
          viewMode === "gallery" ? "lg:grid lg:grid-cols-2 lg:gap-3" : "justify-between",
        )}
      >
        {/* Left half */}
        <div className="@container/launch-profiles flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-[34px] min-w-[140px] max-w-[215px] shrink cursor-pointer items-center justify-between gap-2 rounded-control border border-input bg-background px-2.5 text-left text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:border-border-strong hover:bg-surface-subtle"
              >
                <span className="flex min-w-0 items-center gap-2">
                  {selectedAccount.platform === "meta" ? (
                    <MetaInfinityGlyph className="size-4 shrink-0 text-blue-600" />
                  ) : (
                    <span className="flex size-4 shrink-0 items-center justify-center rounded bg-zinc-900 text-[9px] font-bold text-white">
                      T
                    </span>
                  )}
                  <span className="truncate">{selectedAccount.name.replace("Northstar Goods — ", "Northstar ")}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  {selectedAccount.status === "warning" && (
                    <span className="size-1.5 rounded-full bg-amber-500" title={selectedAccount.statusNote} />
                  )}
                  <ChevronsUpDown className="size-3.5 text-muted-foreground" />
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel>Connected Ad Accounts</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {accounts.map((acc) => {
                const active = acc.id === selectedAccount.id;
                return (
                  <DropdownMenuItem
                    key={acc.id}
                    onClick={() => onSelectAccount(acc.id)}
                    className="flex items-start gap-2.5 py-2"
                  >
                    {acc.platform === "meta" ? (
                      <MetaInfinityGlyph className="mt-0.5 size-4 shrink-0 text-blue-600" />
                    ) : (
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded bg-zinc-900 text-[9px] font-bold text-white">
                        T
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">{acc.name}</p>
                      <p className="font-mono text-[10.5px] text-subtle-foreground">
                        {acc.id} · {acc.currency}
                      </p>
                      {acc.statusNote && (
                        <p className="mt-0.5 text-[10.5px] text-warning-foreground">{acc.statusNote}</p>
                      )}
                    </div>
                    {active && <Check className="mt-1 size-3.5 shrink-0 text-primary" />}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={onOpenAccountSettings}
                  aria-label="Ad account settings"
                  className="size-[34px] shrink-0 border-input text-muted-foreground hover:text-foreground"
                >
                  <Settings className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Ad account settings</TooltipContent>
            </Tooltip>

            {/* Profile chips: circular icon pills below 520px column width, full name pills at >=520px */}
            {viewMode === "gallery" && (
              <div className="flex min-w-0 shrink-0 items-center gap-1.5">
                {currentPage && (
                  <DropdownMenu>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`${isMeta ? "Facebook Page" : "TikTok Identity"}: ${currentPage.name}`}
                            className="flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-input bg-background px-1.5 text-[12.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-border-strong hover:bg-surface-subtle @[520px]/launch-profiles:rounded-control @[520px]/launch-profiles:px-2.5"
                          >
                            <span className="relative flex size-5 shrink-0 items-center justify-center">
                              <span
                                style={{ backgroundColor: currentPage.accentColor }}
                                className="flex size-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                              >
                                {currentPage.initials}
                              </span>
                              <span className="absolute -bottom-0.5 -right-0.5 flex size-3 items-center justify-center rounded-full bg-blue-600 text-[7px] font-bold text-white ring-1 ring-background">
                                {isMeta ? "f" : "T"}
                              </span>
                            </span>
                            <span className="hidden max-w-[115px] truncate @[520px]/launch-profiles:inline">
                              {currentPage.name}
                            </span>
                          </button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        {isMeta ? "Facebook Page" : "TikTok Identity"}: {currentPage.name}
                      </TooltipContent>
                    </Tooltip>
                    <DropdownMenuContent align="start" className="w-56">
                      <DropdownMenuLabel>{isMeta ? "Facebook Page" : "TikTok Identity"}</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {pageOptions.map((page) => (
                        <DropdownMenuItem key={page.id} onClick={() => onSelectPage(page.id)}>
                          <span
                            style={{ backgroundColor: page.accentColor }}
                            className="flex size-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                          >
                            {page.initials}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{page.name}</p>
                            <p className="truncate text-[10.5px] text-subtle-foreground">{page.handle}</p>
                          </div>
                          {page.id === currentPage.id && <Check className="size-3.5 text-primary" />}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                {isMeta && currentIg && (
                  <DropdownMenu>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`Instagram: ${currentIg.handle}`}
                            className="flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-input bg-background px-1.5 text-[12.5px] font-medium text-foreground shadow-2xs transition-colors hover:border-border-strong hover:bg-surface-subtle @[520px]/launch-profiles:rounded-control @[520px]/launch-profiles:px-2.5"
                          >
                            <span className="relative flex size-5 shrink-0 items-center justify-center">
                              <span className="flex size-5 items-center justify-center rounded-full bg-zinc-900 text-[9px] font-bold text-white">
                                {currentIg.initials}
                              </span>
                              <span className="absolute -bottom-0.5 -right-0.5 flex size-3 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-[6.5px] font-bold text-white ring-1 ring-background">
                                IG
                              </span>
                            </span>
                            <span className="hidden max-w-[125px] truncate @[520px]/launch-profiles:inline">
                              {currentIg.handle}
                            </span>
                          </button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">Instagram: {currentIg.handle}</TooltipContent>
                    </Tooltip>
                    <DropdownMenuContent align="start" className="w-56">
                      <DropdownMenuLabel>Instagram Account</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {igOptions.map((ig) => (
                        <DropdownMenuItem key={ig.id} onClick={() => onSelectInstagram(ig.id)}>
                          <span
                            style={{ backgroundColor: ig.accentColor }}
                            className="flex size-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                          >
                            IG
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{ig.name}</p>
                            <p className="truncate text-[10.5px] text-subtle-foreground">{ig.handle}</p>
                          </div>
                          {ig.id === currentIg.id && <Check className="size-3.5 text-primary" />}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
          </TooltipProvider>
        </div>

        {/* Right half: + Load Media aligned with Ads panel left edge; Edit in Table Mode at far right */}
        <div className="flex shrink-0 items-center justify-between gap-2 max-lg:ml-auto">
          <Button
            type="button"
            size="sm"
            onClick={onOpenLoadMedia}
            className="h-[34px] gap-1.5 px-3.5 text-[13px] font-semibold"
          >
            <Plus className="size-3.5" strokeWidth={2.5} />
            <span>Load Media</span>
          </Button>

          <div className="flex items-center gap-1.5">
            {canUndo && (
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={onUndo}
                      aria-label="Undo last change"
                      className="size-[34px] border-input"
                    >
                      <Undo2 className="size-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Undo (⌘Z)</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onChangeViewMode(viewMode === "gallery" ? "table" : "gallery")}
              className="h-[34px] gap-2 border-input px-3 text-[13px] font-medium"
            >
              {viewMode === "gallery" ? (
                <>
                  <Table2 className="size-4 text-muted-foreground" />
                  <span>Edit in Table Mode</span>
                </>
              ) : (
                <>
                  <LayoutGrid className="size-4 text-muted-foreground" />
                  <span>Edit in Gallery Mode</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Account warning strip only when account has warning */}
      {selectedAccount.status === "warning" && selectedAccount.statusNote && (
        <div className="mx-3 mb-2 flex items-center justify-between gap-2 rounded-control border border-amber-200 bg-warning/70 px-3 py-1.5 text-xs text-warning-foreground md:mx-4">
          <span>
            <strong>Account heads-up:</strong> {selectedAccount.statusNote} ({selectedAccount.adsCapUsed}/
            {selectedAccount.adsCapLimit} active ads).
          </span>
          <button
            type="button"
            onClick={onOpenAccountSettings}
            className="shrink-0 cursor-pointer font-semibold underline underline-offset-2"
          >
            View cap
          </button>
        </div>
      )}
    </header>
  );
}
