"use client";

import * as React from "react";
import { ChevronDown, Copy, RefreshCw, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/mock/launch-helpers";
import type { MockAdAccount, MockAdSet } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

interface AdSetsPanelProps {
  account: MockAdAccount;
  adSets: MockAdSet[];
  selectedAdSetIds: string[];
  oneAdPerAdSet: boolean;
  onToggleOneAdPerAdSet: () => void;
  onToggleAdSet: (id: string) => void;
  onClearSelected: () => void;
  onOpenDuplicateAdSet: (preselectedId?: string) => void;
  onOpenDuplicateCampaign: () => void;
}

export function AdSetsPanel({
  account,
  adSets,
  selectedAdSetIds,
  oneAdPerAdSet,
  onToggleOneAdPerAdSet,
  onToggleAdSet,
  onClearSelected,
  onOpenDuplicateAdSet,
  onOpenDuplicateCampaign,
}: AdSetsPanelProps) {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | "ACTIVE" | "PAUSED">("ALL");
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const entityLabel = account.platform === "tiktok" ? "Ad Groups" : "Ad Sets";
  const singularLabel = account.platform === "tiktok" ? "ad group" : "ad set";

  // Keyboard shortcut Cmd+/ to focus Ad Set search
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "/") {
        e.preventDefault();
        inputRef.current?.focus();
        setDropdownOpen(true);
      } else if (e.key === "Escape") {
        setDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close combobox popover on outside click
  React.useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [dropdownOpen]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return adSets.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.campaignName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [adSets, search, statusFilter]);

  const selectedItems = React.useMemo(
    () => adSets.filter((a) => selectedAdSetIds.includes(a.id)),
    [adSets, selectedAdSetIds],
  );

  const handleRefresh = (mode: "active" | "all") => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success(
        mode === "active"
          ? `Refreshed active ${entityLabel.toLowerCase()}`
          : `Synced all ${adSets.length} ${entityLabel.toLowerCase()}`,
      );
    }, 400);
  };

  return (
    <section
      aria-labelledby="ad-sets-heading"
      className="flex flex-col gap-2.5 rounded-panel border border-border bg-card p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="ad-sets-heading" className="text-[15px] font-semibold leading-6 tracking-[-0.01em] text-foreground">
            {entityLabel}
          </h2>
          <span className="rounded-md bg-muted px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-muted-foreground">
            {selectedAdSetIds.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenDuplicateAdSet(selectedAdSetIds[0])}
            className="h-[30px] gap-1.5 px-2.5 text-xs font-semibold"
          >
            <Copy className="size-3.5 text-muted-foreground" />
            <span>Duplicate {singularLabel}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenDuplicateCampaign}
            className="h-[30px] gap-1.5 px-2.5 text-xs font-semibold"
          >
            <Copy className="size-3.5 text-muted-foreground" />
            <span>Duplicate campaign</span>
          </Button>
        </div>
      </div>

      {/* Combobox multi-select box with inline selected ad set chips */}
      <div ref={containerRef} className="relative">
        <div
          onClick={() => {
            inputRef.current?.focus();
            setDropdownOpen(true);
          }}
          className={cn(
            "flex min-h-9 cursor-text flex-wrap items-center gap-1.5 rounded-control border border-input bg-background px-2.5 py-1.5 shadow-2xs transition-colors",
            dropdownOpen && "border-primary ring-2 ring-primary/20",
          )}
        >
          <Search className="size-3.5 shrink-0 text-subtle-foreground" />

          {selectedItems.map((item) => (
            <span
              key={item.id}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex max-w-full items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11.5px] font-medium text-foreground"
            >
              <span className="max-w-[260px] truncate">{item.name}</span>
              <span className="text-[10px] text-subtle-foreground">{account.platform === "meta" ? "∞" : "T"}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleAdSet(item.id);
                }}
                aria-label={`Remove ${item.name}`}
                className="ml-0.5 cursor-pointer text-subtle-foreground hover:text-destructive"
              >
                <X className="size-3" />
              </button>
            </span>
          ))}

          <input
            ref={inputRef}
            type="text"
            value={search}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              setSearch(e.target.value);
              setDropdownOpen(true);
            }}
            placeholder={
              selectedItems.length === 0
                ? `Search by ${account.platform === "tiktok" ? "Ad Group" : "Ad Set"} name or ID`
                : ""
            }
            className="min-w-[60px] flex-1 bg-transparent text-[13px] text-foreground placeholder:text-subtle-foreground focus:outline-none"
          />

          {selectedItems.length > 0 || search ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (search) setSearch("");
                else onClearSelected();
              }}
              aria-label={search ? "Clear search" : "Clear selected ad sets"}
              className="ml-auto shrink-0 cursor-pointer text-subtle-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          ) : (
            <kbd className="ml-auto shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground">
              ⌘/
            </kbd>
          )}
        </div>

        {/* Dropdown popover */}
        {dropdownOpen && (
          <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-overlay border border-border-strong bg-popover shadow-lg">
            <div className="flex items-center justify-between border-b border-divider bg-surface-subtle px-2.5 py-1.5">
              <div className="inline-flex items-center gap-1">
                {(["ALL", "ACTIVE", "PAUSED"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      "cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
                      statusFilter === status
                        ? "bg-accent text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {status === "ALL" ? `All (${adSets.length})` : status === "ACTIVE" ? "Active" : "Paused"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDropdownOpen(false)}
                className="cursor-pointer text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                Done
              </button>
            </div>

            <div className="max-h-[260px] divide-y divide-divider overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                  No {entityLabel.toLowerCase()} match &ldquo;{search}&rdquo;.
                </div>
              ) : (
                filtered.map((item) => {
                  const isSelected = selectedAdSetIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => onToggleAdSet(item.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onToggleAdSet(item.id);
                        }
                      }}
                      className={cn(
                        "group flex cursor-pointer items-start gap-2.5 px-3 py-2 transition-colors",
                        isSelected ? "bg-accent/65" : "bg-popover hover:bg-surface-subtle",
                      )}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => onToggleAdSet(item.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              "size-2 shrink-0 rounded-full",
                              item.status === "ACTIVE" ? "bg-emerald-500" : "bg-zinc-400",
                            )}
                          />
                          <span className="truncate text-[12.5px] font-medium text-foreground">{item.name}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.campaignName}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[10.5px] text-subtle-foreground tabular-nums">
                          <span>{formatCurrency(item.dailyBudget, account.currency)}/d</span>
                          <span>7d: {formatCurrency(item.spend7d, account.currency)}</span>
                          <span>{item.activeAdsCount} ads</span>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDropdownOpen(false);
                          onOpenDuplicateAdSet(item.id);
                        }}
                        title={`Duplicate ${item.name}`}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Copy className="size-3.5" />
                      </Button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom controls row */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm" className="h-[30px] gap-1.5 px-2.5 text-xs font-semibold">
              <RefreshCw className={cn("size-3.5 text-muted-foreground", isRefreshing && "animate-spin")} />
              <span>{account.platform === "tiktok" ? "Ad Group Refresh" : "Ad Set Refresh"}</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => handleRefresh("active")}>Refresh active only</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleRefresh("all")}>Hard refresh all {entityLabel.toLowerCase()}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </section>
  );
}
