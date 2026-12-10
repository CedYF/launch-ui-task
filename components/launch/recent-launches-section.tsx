"use client";

import * as React from "react";
import {
  BarChart2,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  FolderInput,
  Link2,
  Loader2,
  Maximize2,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Checkbox, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/primitives";
import { formatDuration } from "@/lib/mock/launch-helpers";
import type {
  BatchStatus,
  DuplicateHistoryItem,
  LaunchBatch,
  LaunchDraft,
  MockAdAccount,
  SchedulingRule,
} from "@/lib/mock/types";
import { cn } from "@/lib/utils";
import { MediaThumbnail } from "./media-thumbnail";

interface RecentLaunchesSectionProps {
  batches: LaunchBatch[];
  drafts: LaunchDraft[];
  schedulingRules: SchedulingRule[];
  duplicates: DuplicateHistoryItem[];
  accounts: MockAdAccount[];
  activeTab: string;
  onChangeActiveTab: (tab: string) => void;
  onLoadDraft: (draft: LaunchDraft) => void;
  onDeleteDraft: (draftId: string) => void;
  onRetryFailedBatch: (batch: LaunchBatch) => void;
  onLoadBatchIntoLauncher: (batch: LaunchBatch) => void;
  onToggleSchedulingRule: (ruleId: string) => void;
}

const AVATAR_COLORS = ["#0891B2", "#2563EB", "#7C3AED", "#059669", "#D97706"];

function getUserAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function splitDateLabel(raw: string): { day: string; time: string } {
  if (raw.includes(",")) {
    const [day, time] = raw.split(",").map((s) => s.trim());
    return { day: day === "Today" ? "Dec 10" : day === "Yesterday" ? "Dec 9" : day, time };
  }
  return { day: "Dec 10", time: raw };
}

export function RecentLaunchesSection({
  batches,
  drafts,
  schedulingRules,
  duplicates,
  accounts,
  activeTab,
  onChangeActiveTab,
  onLoadDraft,
  onDeleteDraft,
  onRetryFailedBatch,
  onLoadBatchIntoLauncher,
  onToggleSchedulingRule,
}: RecentLaunchesSectionProps) {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | BatchStatus>("all");
  const [accountFilter, setAccountFilter] = React.useState<string>("all");
  const [userFilter, setUserFilter] = React.useState<string>("all");
  const [copyLinksMode, setCopyLinksMode] = React.useState(false);
  const [selectedBatchIds, setSelectedBatchIds] = React.useState<string[]>([]);
  const [inspectedBatchId, setInspectedBatchId] = React.useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const uniqueUsers = React.useMemo(
    () => Array.from(new Set(batches.map((b) => b.launchedBy))),
    [batches],
  );

  const inspectedBatch = React.useMemo(
    () => batches.find((b) => b.id === inspectedBatchId) ?? null,
    [batches, inspectedBatchId],
  );

  const filteredBatches = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((batch) => {
      if (statusFilter !== "all" && batch.status !== statusFilter) return false;
      if (accountFilter !== "all" && batch.accountId !== accountFilter) return false;
      if (userFilter !== "all" && batch.launchedBy !== userFilter) return false;
      if (!q) return true;
      return (
        String(batch.batchNumber).includes(q) ||
        batch.accountName.toLowerCase().includes(q) ||
        batch.launchedBy.toLowerCase().includes(q) ||
        batch.adSetNames.some((n) => n.toLowerCase().includes(q)) ||
        batch.campaignNames.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [batches, search, statusFilter, accountFilter, userFilter]);

  const toggleSelectBatch = (id: string) => {
    setSelectedBatchIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCopyLinks = () => {
    const selected = batches.filter((b) => selectedBatchIds.includes(b.id));
    const totalAds = selected.reduce((sum, b) => sum + b.succeededCount, 0);
    const links = selected
      .flatMap((b) =>
        b.ads
          .filter((a) => a.status === "launched")
          .map((a) => a.previewLink ?? `https://adsmanager.example/batch/${b.batchNumber}/${a.id}`),
      )
      .join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(links);
    }
    toast.success(`Copied ${totalAds} ad preview link(s) to clipboard`);
  };

  const handleExportCsv = () => {
    const header = "Batch,AdSet,Account,Ads,Status,User,DurationSec";
    const rows = filteredBatches.map(
      (b) => `${b.batchNumber},"${b.adSetNames[0]}","${b.accountName}",${b.adsCount},${b.status},"${b.launchedBy}",${b.durationSec}`,
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ad-launches.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredBatches.length} launch rows to CSV`);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Refreshed recent launches");
    }, 350);
  };

  return (
    <section
      id="recent-launches"
      className="mx-3 mb-8 mt-4 flex flex-col overflow-hidden rounded-panel border border-border bg-card shadow-[0_1px_2px_rgba(16,24,40,0.04)] md:mx-4"
    >
      <Tabs value={activeTab} onValueChange={onChangeActiveTab}>
        {/* Tabs header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider px-4 pt-1.5">
          <TabsList className="gap-2 border-b-0">
            <TabsTrigger value="recent" className="px-2.5 pb-2.5 pt-2 text-[13px] font-semibold">
              Ad Launches
            </TabsTrigger>
            <TabsTrigger value="drafts" className="px-2.5 pb-2.5 pt-2 text-[13px] font-medium">
              Launch Drafts
            </TabsTrigger>
            <TabsTrigger value="scheduling" className="px-2.5 pb-2.5 pt-2 text-[13px] font-medium">
              Scheduled Ads
            </TabsTrigger>
            <TabsTrigger value="duplicates" className="px-2.5 pb-2.5 pt-2 text-[13px] font-medium">
              Duplicates
            </TabsTrigger>
          </TabsList>

          {activeTab === "recent" && selectedBatchIds.length > 0 && (
            <div className="mb-1.5 flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">{selectedBatchIds.length} selected</span>
              <Button type="button" size="sm" variant="outline" onClick={handleCopyLinks} className="h-7 text-xs">
                <Link2 className="size-3.5 text-primary" />
                Copy Ad Links
              </Button>
              <button
                type="button"
                onClick={() => setSelectedBatchIds([])}
                className="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* TAB 1: AD LAUNCHES */}
        <TabsContent value="recent" className="m-0">
          {/* Search & filter toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider px-4 py-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-subtle-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by ad set, ad name or batch ID"
                className="h-7 bg-background pl-8 pr-7 text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-subtle-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Ad account filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-7 max-w-44 cursor-pointer items-center gap-1.5 rounded-control border border-input bg-background px-2.5 text-xs font-medium text-foreground/80 transition-colors hover:border-border-strong hover:text-foreground"
                  >
                    <span className="truncate">
                      {accountFilter === "all"
                        ? "Ad account"
                        : (accounts.find((a) => a.id === accountFilter)?.name.replace("Northstar Goods — ", "Northstar ") ?? "Ad account")}
                    </span>
                    <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={() => setAccountFilter("all")} className="justify-between">
                    <span>All accounts</span>
                    {accountFilter === "all" && <Check className="size-3.5 text-primary" />}
                  </DropdownMenuItem>
                  {accounts.map((acc) => (
                    <DropdownMenuItem
                      key={acc.id}
                      onClick={() => setAccountFilter(acc.id)}
                      className="justify-between"
                    >
                      <span className="truncate">{acc.name.replace("Northstar Goods — ", "Northstar ")}</span>
                      {accountFilter === acc.id && <Check className="size-3.5 text-primary" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* User filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-7 max-w-36 cursor-pointer items-center gap-1.5 rounded-control border border-input bg-background px-2.5 text-xs font-medium text-foreground/80 transition-colors hover:border-border-strong hover:text-foreground"
                  >
                    <span className="truncate">{userFilter === "all" ? "User" : userFilter}</span>
                    <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem onClick={() => setUserFilter("all")} className="justify-between">
                    <span>All users</span>
                    {userFilter === "all" && <Check className="size-3.5 text-primary" />}
                  </DropdownMenuItem>
                  {uniqueUsers.map((user) => (
                    <DropdownMenuItem key={user} onClick={() => setUserFilter(user)} className="justify-between">
                      <span>{user}</span>
                      {userFilter === user && <Check className="size-3.5 text-primary" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Status filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-control border border-input bg-background px-2.5 text-xs font-medium text-foreground/80 transition-colors hover:border-border-strong hover:text-foreground"
                  >
                    <span>
                      {statusFilter === "all"
                        ? "Status"
                        : statusFilter === "completed"
                          ? "Success"
                          : statusFilter === "failed"
                            ? "Error"
                            : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                    </span>
                    <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36">
                  {(
                    [
                      ["all", "All statuses"],
                      ["launching", "Launching"],
                      ["completed", "Success"],
                      ["partial", "Partial"],
                      ["failed", "Error"],
                    ] as const
                  ).map(([val, label]) => (
                    <DropdownMenuItem
                      key={val}
                      onClick={() => setStatusFilter(val)}
                      className="justify-between"
                    >
                      <span>{label}</span>
                      {statusFilter === val && <Check className="size-3.5 text-primary" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => toast.info("Showing launches from the last 30 days")}
                title="Pick a date range"
                aria-label="Pick a date range"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <Calendar className="size-3.5" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => {
                  setCopyLinksMode((v) => !v);
                  if (copyLinksMode) setSelectedBatchIds([]);
                }}
                title="Select batches to copy ad links"
                aria-label="Select batches to copy ad links"
                className={cn(
                  "h-7 w-7",
                  copyLinksMode ? "border-primary/40 bg-accent text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Link2 className="size-3.5" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={handleExportCsv}
                title="Export launches CSV"
                aria-label="Export launches"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <Download className="size-3.5" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={handleRefresh}
                title="Refresh launches"
                aria-label="Refresh launches"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <RefreshCw className={cn("size-3.5", isRefreshing && "animate-spin")} />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() =>
                  toast.info(`${batches.reduce((s, b) => s + b.succeededCount, 0)} ads launched across ${batches.length} recent batches`)
                }
                title="Launch stats"
                aria-label="Launch stats"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <BarChart2 className="size-3.5" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => toast.info("Table columns are configured for default launch view")}
                title="Table settings"
                aria-label="Table settings"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <Settings className="size-3.5" />
              </Button>
            </div>
          </div>

          {/* 11-column Ad Launches table — fits cleanly at 1280px+ with container-responsive View Details */}
          <div className="@container/launches-table overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/60 text-[10.5px] font-semibold uppercase tracking-wider text-subtle-foreground">
                  {copyLinksMode && (
                    <th className="w-9 pl-3.5 pr-1 py-2.5">
                      <Checkbox
                        checked={
                          filteredBatches.length > 0 &&
                          filteredBatches.every((b) => selectedBatchIds.includes(b.id))
                        }
                        onCheckedChange={(checked) =>
                          setSelectedBatchIds(checked === true ? filteredBatches.map((b) => b.id) : [])
                        }
                        aria-label="Select all launches"
                      />
                    </th>
                  )}
                  <th className={cn("w-20 py-2.5", copyLinksMode ? "px-1.5" : "pl-3.5 pr-1.5")}>Creatives</th>
                  <th className="min-w-[140px] px-1.5 py-2.5">Adsets</th>
                  <th className="w-28 px-1.5 py-2.5">Account</th>
                  <th className="w-12 px-1 py-2.5 text-center" title="Profiles">
                    <Users className="mx-auto size-3.5" />
                  </th>
                  <th className="w-10 px-1.5 py-2.5 text-right">Ads</th>
                  <th className="w-12 px-1.5 py-2.5 text-right">Adsets</th>
                  <th className="w-20 px-1.5 py-2.5">Date</th>
                  <th className="w-28 px-1.5 py-2.5">User</th>
                  <th className="w-12 px-1.5 py-2.5 text-right">Time</th>
                  <th className="w-28 px-1.5 py-2.5">Status</th>
                  <th className="w-12 @[1060px]/launches-table:w-28 pl-1.5 pr-3.5 py-2.5 text-right">
                    <span className="hidden @[1060px]/launches-table:inline">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {filteredBatches.length === 0 ? (
                  <tr>
                    <td colSpan={copyLinksMode ? 12 : 11} className="px-4 py-12 text-center text-muted-foreground">
                      No launches match the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredBatches.map((batch, index) => {
                    const { day, time } = splitDateLabel(batch.createdAt);
                    return (
                      <tr
                        key={batch.id}
                        onClick={() => setInspectedBatchId(batch.id)}
                        className={cn(
                          "cursor-pointer transition-colors hover:bg-accent/30",
                          index % 2 === 0 ? "bg-card" : "bg-surface-subtle/50",
                          batch.status === "launching" && "bg-accent/35",
                        )}
                      >
                        {copyLinksMode && (
                          <td className="pl-4 pr-1 py-3" onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={selectedBatchIds.includes(batch.id)}
                              onCheckedChange={() => toggleSelectBatch(batch.id)}
                              aria-label={`Select batch ${batch.batchNumber}`}
                            />
                          </td>
                        )}

                        {/* Creatives thumbnails (exact 24px overlapping tiles + mono +N tile) */}
                        <td className={cn("py-2.5", copyLinksMode ? "px-1.5" : "pl-3.5 pr-1.5")}>
                          <div className="flex items-center">
                            {batch.creatives.slice(0, 2).map((asset, i) => (
                              <div
                                key={`${batch.id}-${asset.id}-${i}`}
                                className={cn(
                                  "relative size-6 shrink-0 overflow-hidden rounded-[5px] bg-muted ring-1 ring-card",
                                  i > 0 && "-ml-1.5",
                                )}
                              >
                                <MediaThumbnail media={asset} size="xs" showBadges={false} className="size-6 rounded-[5px]" />
                              </div>
                            ))}
                            {batch.creatives.length > 2 && (
                              <span className="-ml-1.5 flex h-6 min-w-6 shrink-0 items-center justify-center rounded-[5px] border border-input bg-muted px-1 font-mono text-[9.5px] tabular-nums text-subtle-foreground">
                                +{batch.creatives.length - 2}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Adsets + batch ID */}
                        <td className="px-1.5 py-2.5">
                          <p className="max-w-[165px] truncate font-semibold text-foreground">
                            {batch.adSetNames[0]}
                            {batch.adSetNames.length > 1 && (
                              <span className="ml-1 font-normal text-subtle-foreground">
                                +{batch.adSetNames.length - 1}
                              </span>
                            )}
                          </p>
                          <p className="font-mono text-[11px] text-subtle-foreground">{batch.batchNumber}</p>
                        </td>

                        {/* Account */}
                        <td className="px-1.5 py-2.5">
                          <div className="flex items-center gap-1.5">
                            {batch.platform === "meta" ? (
                              <svg viewBox="0 0 24 24" fill="none" className="size-4 shrink-0 text-blue-600" aria-hidden="true">
                                <path
                                  d="M5.2 15.8c-1.5 0-2.7-1.5-2.7-3.6 0-2.7 1.7-5 3.8-5 1.8 0 3.1 1.4 4.5 3.6l1.2 1.9 1.2-1.9c1.4-2.2 2.7-3.6 4.5-3.6 2.1 0 3.8 2.3 3.8 5 0 2.1-1.2 3.6-2.7 3.6-1.4 0-2.4-.9-3.9-3.2L12 8.9l-2.9 3.7c-1.5 2.3-2.5 3.2-3.9 3.2Z"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            ) : (
                              <span className="flex size-4 shrink-0 items-center justify-center rounded bg-zinc-900 text-[9px] font-bold text-white">
                                T
                              </span>
                            )}
                            <span className="max-w-[96px] truncate text-foreground">
                              {batch.accountName.replace("Northstar Goods — ", "Northstar ")}
                            </span>
                          </div>
                        </td>

                        {/* Profiles mini circles */}
                        <td className="px-1 py-2.5">
                          <div className="flex items-center justify-center -space-x-1.5" title={`${batch.pageName} ${batch.instagramHandle ?? ""}`}>
                            <span className="flex size-5 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white ring-2 ring-card">
                              {batch.platform === "meta" ? "f" : "T"}
                            </span>
                            {batch.instagramHandle && (
                              <span className="flex size-5 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-[8px] font-bold text-white ring-2 ring-card">
                                IG
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Ads count */}
                        <td className="px-1.5 py-2.5 text-right font-semibold tabular-nums text-foreground">
                          {batch.adsCount}
                        </td>

                        {/* Adsets count */}
                        <td className="px-1.5 py-2.5 text-right tabular-nums text-muted-foreground">
                          {batch.adSetsCount}
                        </td>

                        {/* Date (2-line stacked) */}
                        <td className="px-1.5 py-2.5 whitespace-nowrap">
                          <p className="font-semibold text-foreground">{day}</p>
                          <p className="text-[11px] text-subtle-foreground">{time}</p>
                        </td>

                        {/* User with colored initial circle */}
                        <td className="px-1.5 py-2.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span
                              style={{ backgroundColor: getUserAvatarColor(batch.launchedBy) }}
                              className="flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                            >
                              {batch.launchedBy.charAt(0)}
                            </span>
                            <span className="max-w-[82px] truncate text-foreground">{batch.launchedBy}</span>
                          </div>
                        </td>

                        {/* Duration */}
                        <td className="px-1.5 py-2.5 text-right font-mono text-[11.5px] tabular-nums text-muted-foreground">
                          {formatDuration(batch.durationSec)}
                        </td>

                        {/* Status */}
                        <td className="px-1.5 py-2.5">
                          {batch.status === "launching" ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="inline-flex items-center gap-1.5 font-medium text-primary">
                                  <Loader2 className="size-3 animate-spin" />
                                  {batch.stageLabel ?? "Launching..."}
                                </span>
                                <span className="font-mono tabular-nums text-primary">
                                  {batch.progressPercent ?? 25}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-primary/15">
                                <div
                                  style={{ width: `${batch.progressPercent ?? 25}%` }}
                                  className="h-full rounded-full bg-primary transition-all duration-300"
                                />
                              </div>
                            </div>
                          ) : batch.status === "completed" ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                              <span className="size-1.5 rounded-full bg-emerald-500" />
                              Success
                            </span>
                          ) : batch.status === "partial" ? (
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-warning-foreground">
                                <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />
                                Partial ({batch.succeededCount}/{batch.adsCount})
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRetryFailedBatch(batch);
                                }}
                                className="shrink-0 cursor-pointer rounded-md border border-input bg-background px-1.5 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted"
                              >
                                Retry
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-destructive">
                                <span className="size-1.5 shrink-0 rounded-full bg-destructive" />
                                Error
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRetryFailedBatch(batch);
                                }}
                                className="shrink-0 cursor-pointer rounded-md border border-input bg-background px-1.5 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted"
                              >
                                Retry
                              </button>
                            </div>
                          )}
                        </td>

                        {/* View Details button: full label when wide, compact expand square on narrower screens */}
                        <td className="pl-1.5 pr-3.5 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setInspectedBatchId(batch.id)}
                            aria-label={`View batch ${batch.batchNumber} details`}
                            title="View Details"
                            className="h-[26px] gap-1.5 border-input px-1.5 @[1060px]/launches-table:px-2.5 text-xs font-medium text-foreground"
                          >
                            <span className="hidden @[1060px]/launches-table:inline">View Details</span>
                            <Maximize2 className="size-3 text-muted-foreground" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* TAB 2: LAUNCH DRAFTS */}
        <TabsContent value="drafts" className="m-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/60 text-[10.5px] font-semibold uppercase tracking-wider text-subtle-foreground">
                  <th className="pl-4 pr-2 py-2.5">Draft Title</th>
                  <th className="px-2 py-2.5">Account</th>
                  <th className="px-2 py-2.5">Mode</th>
                  <th className="px-2 py-2.5 text-right">Creatives</th>
                  <th className="px-2 py-2.5 text-right">Ad Sets</th>
                  <th className="px-2 py-2.5">Updated</th>
                  <th className="px-2 py-2.5">Author</th>
                  <th className="pl-2 pr-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {drafts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                      No saved drafts yet. Click <strong>Save</strong> in the Ads footer to save a draft.
                    </td>
                  </tr>
                ) : (
                  drafts.map((draft, idx) => (
                    <tr key={draft.id} className={idx % 2 === 0 ? "bg-card" : "bg-surface-subtle/50"}>
                      <td className="pl-4 pr-2 py-3 font-medium text-foreground">{draft.title}</td>
                      <td className="px-2 py-3 text-muted-foreground">{draft.accountName}</td>
                      <td className="px-2 py-3">
                        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
                          {draft.viewMode}
                        </span>
                      </td>
                      <td className="px-2 py-3 text-right tabular-nums">{draft.adsCount}</td>
                      <td className="px-2 py-3 text-right tabular-nums">{draft.adSetsCount}</td>
                      <td className="px-2 py-3 text-muted-foreground">{draft.updatedAt}</td>
                      <td className="px-2 py-3 text-foreground">{draft.createdBy}</td>
                      <td className="pl-2 pr-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => onLoadDraft(draft)}
                            className="h-7 text-[11.5px]"
                          >
                            <FolderInput className="size-3.5 text-primary" />
                            Load Draft
                          </Button>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => onDeleteDraft(draft.id)}
                            aria-label={`Delete draft ${draft.title}`}
                            className="size-7 text-subtle-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* TAB 3: SCHEDULED ADS */}
        <TabsContent value="scheduling" className="m-0">
          <div className="divide-y divide-divider">
            {schedulingRules.map((rule) => (
              <div key={rule.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <CalendarClock className="mt-0.5 size-4 text-primary" />
                  <div>
                    <p className="font-semibold text-foreground">{rule.name}</p>
                    <p className="text-muted-foreground">
                      {rule.accountName} · {rule.cadence} · {rule.targetAdSets} ad set(s)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-subtle-foreground">Next: {rule.nextRun}</span>
                  <button
                    type="button"
                    onClick={() => onToggleSchedulingRule(rule.id)}
                    className={cn(
                      "cursor-pointer rounded-md px-2.5 py-1 text-[11.5px] font-semibold transition-colors",
                      rule.status === "Active"
                        ? "bg-success text-success-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {rule.status}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* TAB 4: DUPLICATES */}
        <TabsContent value="duplicates" className="m-0">
          <div className="divide-y divide-divider">
            {duplicates.map((dup) => (
              <div key={dup.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Copy className="mt-0.5 size-4 text-muted-foreground" />
                  <div>
                    <p className="font-semibold text-foreground">
                      {dup.targetName}{" "}
                      <span className="ml-1 rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                        {dup.kind}
                      </span>
                    </p>
                    <p className="text-muted-foreground">
                      From: {dup.sourceName} · {dup.accountName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-subtle-foreground">
                  <span>{dup.createdBy}</span>
                  <span>{dup.createdAt}</span>
                  <span className="rounded-md bg-success px-2 py-0.5 text-[11px] font-medium text-success-foreground">
                    {dup.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Batch Details Modal */}
      <Dialog open={Boolean(inspectedBatch)} onOpenChange={(open) => !open && setInspectedBatchId(null)}>
        <DialogContent className="max-w-3xl gap-0 overflow-hidden p-0">
          {inspectedBatch && (
            <>
              <div className="border-b border-divider px-5 py-4">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <span>Launch Batch #{inspectedBatch.batchNumber}</span>
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize",
                        inspectedBatch.status === "completed" && "bg-success text-success-foreground",
                        inspectedBatch.status === "partial" && "bg-warning text-warning-foreground",
                        inspectedBatch.status === "failed" && "bg-destructive/10 text-destructive",
                        inspectedBatch.status === "launching" && "bg-accent text-primary",
                      )}
                    >
                      {inspectedBatch.status === "completed" ? "Success" : inspectedBatch.status}
                    </span>
                  </DialogTitle>
                  <DialogDescription>
                    {inspectedBatch.accountName} · Launched by {inspectedBatch.launchedBy} · {inspectedBatch.createdAt} ·{" "}
                    {formatDuration(inspectedBatch.durationSec)}
                  </DialogDescription>
                </DialogHeader>
              </div>

              <div className="max-h-[420px] divide-y divide-divider overflow-y-auto px-5 py-2">
                {inspectedBatch.ads.map((ad) => (
                  <div key={ad.id} className="flex items-start gap-3 py-3 text-xs">
                    <MediaThumbnail media={ad.media} size="sm" showBadges={false} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold text-foreground">{ad.adName}</p>
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] capitalize text-muted-foreground">
                          {ad.format}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-muted-foreground">
                        {ad.campaignName} → {ad.adSetName}
                      </p>
                      {ad.errorMessage && (
                        <p className="mt-1.5 rounded-md border border-destructive/20 bg-destructive/10 px-2.5 py-1.5 text-[11.5px] text-destructive">
                          {ad.errorMessage}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {ad.status === "launched" ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-success px-2 py-0.5 text-[11px] font-medium text-success-foreground">
                          <CheckCircle2 className="size-3" />
                          Launched
                        </span>
                      ) : ad.status === "failed" ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
                          <XCircle className="size-3" />
                          Failed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-primary">
                          <Loader2 className="size-3 animate-spin" />
                          Publishing
                        </span>
                      )}
                      {ad.previewLink && (
                        <button
                          type="button"
                          onClick={() => toast.info("Ad preview link", { description: ad.previewLink })}
                          className="cursor-pointer rounded-control p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          title="Open in Ads Manager"
                        >
                          <ExternalLink className="size-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <DialogFooter className="border-t border-divider bg-surface-subtle px-5 py-3">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => {
                    onLoadBatchIntoLauncher(inspectedBatch);
                    setInspectedBatchId(null);
                  }}
                >
                  <FolderInput className="size-3.5 text-primary" />
                  Load Setup into Launcher
                </Button>
                {(inspectedBatch.status === "failed" || inspectedBatch.status === "partial") && (
                  <Button
                    type="button"
                    size="md"
                    onClick={() => {
                      onRetryFailedBatch(inspectedBatch);
                      setInspectedBatchId(null);
                    }}
                  >
                    <RotateCcw className="size-3.5" />
                    Retry Failed Ads
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
