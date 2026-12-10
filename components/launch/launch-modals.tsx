"use client";

import * as React from "react";
import {
  Check,
  Cloud,
  Copy,
  FolderOpen,
  Heart,
  MessageCircle,
  Search,
  Send,
  Smartphone,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/primitives";
import { MOCK_CTA_OPTIONS } from "@/lib/mock/data";
import type {
  AdSetupConfig,
  AspectRatio,
  LaunchAdItem,
  MockAdAccount,
  MockAdSet,
  MockMediaAsset,
  MockProfile,
} from "@/lib/mock/types";
import { cn } from "@/lib/utils";
import { MediaThumbnail } from "./media-thumbnail";

/* -------------------------------------------------------------------------- */
/* 1. Load Media Modal                                                        */
/* -------------------------------------------------------------------------- */

interface LoadMediaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  library: MockMediaAsset[];
  onAddAssets: (assets: MockMediaAsset[]) => void;
}

const SOURCE_TABS = ["All", "Library", "Google Drive", "Dropbox", "Frame.io"] as const;
const RATIO_FILTERS: ("ALL" | AspectRatio)[] = ["ALL", "9:16", "4:5", "1:1", "16:9"];

export function LoadMediaModal({ open, onOpenChange, library, onAddAssets }: LoadMediaModalProps) {
  const [sourceTab, setSourceTab] = React.useState<(typeof SOURCE_TABS)[number]>("All");
  const [ratio, setRatio] = React.useState<"ALL" | AspectRatio>("ALL");
  const [search, setSearch] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return library.filter((asset) => {
      if (sourceTab !== "All" && asset.source !== sourceTab) return false;
      if (ratio !== "ALL" && asset.aspectRatio !== ratio) return false;
      if (!q) return true;
      return (
        asset.name.toLowerCase().includes(q) ||
        asset.folder.toLowerCase().includes(q) ||
        asset.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [library, sourceTab, ratio, search]);

  const toggleAsset = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleConfirm = () => {
    const chosen = library.filter((a) => selectedIds.includes(a.id));
    if (chosen.length === 0) return;
    onAddAssets(chosen);
    setSelectedIds([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl gap-0 overflow-hidden p-0">
        <div className="border-b border-divider px-5 py-4">
          <DialogHeader>
            <DialogTitle>Load Media</DialogTitle>
            <DialogDescription>
              Choose creatives from your workspace library or connected cloud drives.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-control border border-border bg-surface-subtle p-0.5">
              {SOURCE_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSourceTab(tab)}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium transition-colors",
                    sourceTab === tab
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab === "Google Drive" || tab === "Dropbox" ? (
                    <Cloud className="size-3.5 text-primary" />
                  ) : (
                    <FolderOpen className="size-3.5 text-muted-foreground" />
                  )}
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative ml-auto min-w-[180px] flex-1 sm:max-w-[240px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-subtle-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search creatives or tags..."
                className="h-8 pl-8 text-xs"
              />
            </div>

            <div className="inline-flex h-8 items-center rounded-control border border-border bg-surface-subtle p-0.5">
              {RATIO_FILTERS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRatio(r)}
                  className={cn(
                    "h-full cursor-pointer rounded-[5px] px-2 text-[11px] font-medium transition-colors",
                    ratio === r ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground",
                  )}
                >
                  {r === "ALL" ? "All" : r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-h-[430px] overflow-y-auto p-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {filtered.map((asset) => {
              const selected = selectedIds.includes(asset.id);
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => toggleAsset(asset.id)}
                  className={cn(
                    "group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition-all",
                    selected
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border hover:border-border-strong",
                  )}
                >
                  <div className="relative">
                    <MediaThumbnail media={asset} size="md" showBadges={false} />
                    <span className="absolute left-2 top-2 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                      {asset.aspectRatio}
                      {asset.durationSec ? ` · 0:${String(asset.durationSec).padStart(2, "0")}` : ""}
                    </span>
                    <span
                      className={cn(
                        "absolute right-2 top-2 flex size-5 items-center justify-center rounded-full border text-white transition-colors",
                        selected ? "border-primary bg-primary" : "border-white/70 bg-black/35",
                      )}
                    >
                      {selected && <Check className="size-3" strokeWidth={3} />}
                    </span>
                  </div>
                  <div className="space-y-0.5 p-2">
                    <p className="truncate text-xs font-medium text-foreground">{asset.name}</p>
                    <p className="flex items-center justify-between text-[10.5px] text-subtle-foreground">
                      <span>{asset.source}</span>
                      <span className="tabular-nums">{asset.fileSizeMb} MB</span>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-divider bg-surface-subtle px-5 py-3">
          <span className="text-xs text-muted-foreground">
            {selectedIds.length} creative{selectedIds.length === 1 ? "" : "s"} selected
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="md" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" size="md" disabled={selectedIds.length === 0} onClick={handleConfirm}>
              <Upload className="size-3.5" />
              Add {selectedIds.length > 0 ? selectedIds.length : ""} to Launch
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Ad Preview Modal                                                        */
/* -------------------------------------------------------------------------- */

interface AdPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: LaunchAdItem | null;
  setup: AdSetupConfig;
  page?: MockProfile;
}

export function AdPreviewModal({ open, onOpenChange, item, setup, page }: AdPreviewModalProps) {
  const [placement, setPlacement] = React.useState<"feed" | "reels">("feed");

  if (!item) return null;

  const primaryText = item.primaryTextOverride ?? setup.primaryTexts[0] ?? "";
  const headline = item.headlineOverride ?? setup.headlines[0] ?? "Shop Northstar Goods";
  const description = item.descriptionOverride ?? setup.descriptions[0] ?? "";
  const cta = item.ctaOverride ?? setup.cta;
  const displayLink = setup.displayLink || "northstargoods.example";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Smartphone className="size-4 text-primary" />
            Ad Preview
          </DialogTitle>
          <DialogDescription className="truncate">{item.adName}</DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-center gap-1 rounded-control border border-border bg-surface-subtle p-1">
          <button
            type="button"
            onClick={() => setPlacement("feed")}
            className={cn(
              "flex-1 cursor-pointer rounded-[5px] py-1.5 text-xs font-semibold transition-colors",
              placement === "feed" ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground",
            )}
          >
            Instagram / FB Feed
          </button>
          <button
            type="button"
            onClick={() => setPlacement("reels")}
            className={cn(
              "flex-1 cursor-pointer rounded-[5px] py-1.5 text-xs font-semibold transition-colors",
              placement === "reels" ? "bg-background text-foreground shadow-2xs" : "text-muted-foreground",
            )}
          >
            Reels / Stories 9:16
          </button>
        </div>

        {placement === "feed" ? (
          <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-xl border border-border-strong bg-background shadow-md">
            {/* Page header */}
            <div className="flex items-center gap-2.5 px-3 py-2.5">
              <span
                style={{ backgroundColor: page?.accentColor ?? "#2563EB" }}
                className="flex size-8 items-center justify-center rounded-full text-xs font-bold text-white"
              >
                {page?.initials ?? "NG"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-foreground">{page?.name ?? "Northstar Goods"}</p>
                <p className="text-[10.5px] text-subtle-foreground">Sponsored</p>
              </div>
            </div>
            {/* Primary text */}
            <div className="px-3 pb-2.5 text-xs leading-relaxed text-foreground">
              <p className="line-clamp-3 whitespace-pre-line">{primaryText}</p>
            </div>
            {/* Media */}
            <MediaThumbnail media={item.media} size="md" className="rounded-none" />
            {/* CTA bar */}
            <div className="flex items-center justify-between gap-2 border-t border-divider bg-surface-subtle px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[10px] uppercase tracking-wide text-subtle-foreground">{displayLink}</p>
                <p className="truncate text-xs font-semibold text-foreground">{headline}</p>
                {description && <p className="truncate text-[11px] text-muted-foreground">{description}</p>}
              </div>
              <span className="shrink-0 rounded-control bg-foreground px-3 py-1.5 text-xs font-semibold text-background">
                {cta}
              </span>
            </div>
            {/* Social bar */}
            <div className="flex items-center gap-4 border-t border-divider px-3 py-2 text-muted-foreground">
              <Heart className="size-4" />
              <MessageCircle className="size-4" />
              <Send className="size-4" />
            </div>
          </div>
        ) : (
          <div className="relative mx-auto w-full max-w-[270px] overflow-hidden rounded-2xl border-4 border-zinc-900 shadow-lg">
            <MediaThumbnail media={item.media} size="lg" className="rounded-none" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 text-white">
              <p className="text-xs font-semibold">{page?.handle ?? "@northstargoods"}</p>
              <p className="mt-1 line-clamp-2 text-[11px] text-white/90">{primaryText}</p>
              <div className="mt-2.5 flex items-center justify-between rounded-control bg-primary px-3 py-2 text-xs font-semibold text-white">
                <span>{cta}</span>
                <span>→</span>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Duplicate Ad Set Modal                                                  */
/* -------------------------------------------------------------------------- */

interface DuplicateAdSetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  adSets: MockAdSet[];
  preselectedId?: string;
  currency: "USD" | "GBP" | "EUR";
  onCreateDuplicate: (params: {
    sourceId: string;
    name: string;
    dailyBudget: number;
    status: "ACTIVE" | "PAUSED";
    copies: number;
  }) => void;
}

export function DuplicateAdSetModal({
  open,
  onOpenChange,
  adSets,
  preselectedId,
  currency,
  onCreateDuplicate,
}: DuplicateAdSetModalProps) {
  const defaultSource = adSets.find((a) => a.id === preselectedId) ?? adSets[0];
  const [sourceId, setSourceId] = React.useState(defaultSource?.id ?? "");
  const [name, setName] = React.useState(defaultSource ? `${defaultSource.name} — Copy` : "");
  const [budget, setBudget] = React.useState(String(defaultSource?.dailyBudget ?? 250));
  const [status, setStatus] = React.useState<"ACTIVE" | "PAUSED">("PAUSED");
  const [copies, setCopies] = React.useState(1);

  React.useEffect(() => {
    if (!open) return;
    const src = adSets.find((a) => a.id === preselectedId) ?? adSets[0];
    if (src) {
      setSourceId(src.id);
      setName(`${src.name} — Batch ${Math.floor(Math.random() * 20) + 15}`);
      setBudget(String(src.dailyBudget));
    }
  }, [open, preselectedId, adSets]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceId || !name.trim()) return;
    onCreateDuplicate({
      sourceId,
      name: name.trim(),
      dailyBudget: Math.max(20, Number(budget) || 150),
      status,
      copies,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Copy className="size-4 text-primary" />
              Duplicate Ad Set
            </DialogTitle>
            <DialogDescription>
              Clone targeting, optimization, and placement settings from an existing ad set.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Source Ad Set</label>
              <select
                value={sourceId}
                onChange={(e) => {
                  setSourceId(e.target.value);
                  const found = adSets.find((a) => a.id === e.target.value);
                  if (found) {
                    setName(`${found.name} — Copy`);
                    setBudget(String(found.dailyBudget));
                  }
                }}
                className="flex h-9 w-full rounded-control border border-input bg-background px-2.5 text-xs"
              >
                {adSets.map((as) => (
                  <option key={as.id} value={as.id}>
                    {as.name} ({as.campaignName})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">New Ad Set Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="h-9 text-xs" required />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Daily Budget ({currency})</label>
                <Input
                  type="number"
                  min={20}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "ACTIVE" | "PAUSED")}
                  className="flex h-9 w-full rounded-control border border-input bg-background px-2 text-xs"
                >
                  <option value="PAUSED">Paused</option>
                  <option value="ACTIVE">Active</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Copies</label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={copies}
                  onChange={(e) => setCopies(Math.min(5, Math.max(1, Number(e.target.value) || 1)))}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" size="md" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" size="md">
              Create &amp; Select
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Duplicate Campaign Modal                                                */
/* -------------------------------------------------------------------------- */

interface DuplicateCampaignModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  adSets: MockAdSet[];
  onCreateCampaignDuplicate: (params: { sourceCampaignName: string; newCampaignName: string }) => void;
}

export function DuplicateCampaignModal({
  open,
  onOpenChange,
  adSets,
  onCreateCampaignDuplicate,
}: DuplicateCampaignModalProps) {
  const campaigns = React.useMemo(
    () => Array.from(new Set(adSets.map((a) => a.campaignName))),
    [adSets],
  );
  const [sourceCampaign, setSourceCampaign] = React.useState(campaigns[0] ?? "");
  const [newName, setNewName] = React.useState(campaigns[0] ? `${campaigns[0]} — Scale Copy` : "");

  React.useEffect(() => {
    if (!open || campaigns.length === 0) return;
    setSourceCampaign(campaigns[0]);
    setNewName(`${campaigns[0]} — Scale Copy`);
  }, [open, campaigns]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceCampaign || !newName.trim()) return;
    onCreateCampaignDuplicate({ sourceCampaignName: sourceCampaign, newCampaignName: newName.trim() });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Duplicate Campaign</DialogTitle>
            <DialogDescription>
              Create a campaign copy with a starter ad set automatically selected for launch.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Source Campaign</label>
              <select
                value={sourceCampaign}
                onChange={(e) => {
                  setSourceCampaign(e.target.value);
                  setNewName(`${e.target.value} — Scale Copy`);
                }}
                className="flex h-9 w-full rounded-control border border-input bg-background px-2.5 text-xs"
              >
                {campaigns.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">New Campaign Name</label>
              <Input value={newName} onChange={(e) => setNewName(e.target.value)} className="h-9 text-xs" required />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="md" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" size="md">
              Duplicate Campaign
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Ad Account Defaults Modal                                               */
/* -------------------------------------------------------------------------- */

interface AccountSettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account: MockAdAccount;
  onUpdateAccount: (patch: Partial<MockAdAccount>) => void;
}

export function AccountSettingsModal({ open, onOpenChange, account, onUpdateAccount }: AccountSettingsModalProps) {
  const [utm, setUtm] = React.useState(account.defaultUtmTemplate);
  const [naming, setNaming] = React.useState(account.defaultNamingTemplate);
  const [pausedDefault, setPausedDefault] = React.useState(account.defaultLaunchAsPaused);
  const [advPlus, setAdvPlus] = React.useState(account.advantagePlusEnhancementsDefault);

  React.useEffect(() => {
    setUtm(account.defaultUtmTemplate);
    setNaming(account.defaultNamingTemplate);
    setPausedDefault(account.defaultLaunchAsPaused);
    setAdvPlus(account.advantagePlusEnhancementsDefault);
  }, [account, open]);

  const capPct = Math.min(100, Math.round((account.adsCapUsed / account.adsCapLimit) * 100));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Ad Account Launch Defaults</DialogTitle>
          <DialogDescription>
            {account.name} ({account.id}) · {account.timezone}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-surface-subtle p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">Active Ads Account Cap</span>
              <span className="font-mono tabular-nums text-muted-foreground">
                {account.adsCapUsed} / {account.adsCapLimit} ({capPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                style={{ width: `${capPct}%` }}
                className={cn("h-full rounded-full", capPct > 80 ? "bg-amber-500" : "bg-primary")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold">Default Naming Template</label>
            <Input value={naming} onChange={(e) => setNaming(e.target.value)} className="h-8 font-mono text-xs" />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold">Default UTM Template</label>
            <Input value={utm} onChange={(e) => setUtm(e.target.value)} className="h-8 font-mono text-xs" />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <div>
              <p className="text-xs font-medium">Launch new ads as Paused by default</p>
              <p className="text-[11px] text-subtle-foreground">Prevents accidental spend before QA</p>
            </div>
            <Switch checked={pausedDefault} onCheckedChange={setPausedDefault} />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <div>
              <p className="text-xs font-medium">Enable Advantage+ Creative Enhancements</p>
              <p className="text-[11px] text-subtle-foreground">Applied when switching to this account</p>
            </div>
            <Switch checked={advPlus} onCheckedChange={setAdvPlus} />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" size="md" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            size="md"
            onClick={() => {
              onUpdateAccount({
                defaultUtmTemplate: utm,
                defaultNamingTemplate: naming,
                defaultLaunchAsPaused: pausedDefault,
                advantagePlusEnhancementsDefault: advPlus,
              });
              onOpenChange(false);
            }}
          >
            Save Defaults
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Per-Ad Copy Override Modal                                              */
/* -------------------------------------------------------------------------- */

interface PerAdOverrideModalProps {
  item: LaunchAdItem | null;
  setup: AdSetupConfig;
  onClose: () => void;
  onSave: (id: string, patch: Partial<LaunchAdItem>) => void;
}

export function PerAdOverrideModal({ item, setup, onClose, onSave }: PerAdOverrideModalProps) {
  const [primaryText, setPrimaryText] = React.useState("");
  const [headline, setHeadline] = React.useState("");
  const [cta, setCta] = React.useState("");
  const [url, setUrl] = React.useState("");

  React.useEffect(() => {
    if (!item) return;
    setPrimaryText(item.primaryTextOverride ?? "");
    setHeadline(item.headlineOverride ?? "");
    setCta(item.ctaOverride ?? "");
    setUrl(item.websiteUrlOverride ?? "");
  }, [item]);

  if (!item) return null;

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Customize Ad Copy</DialogTitle>
          <DialogDescription>
            Leave blank to inherit shared Ad Setup values. Overrides apply only to <strong>{item.adName}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Primary Text Override</label>
            <Textarea
              value={primaryText}
              onChange={(e) => setPrimaryText(e.target.value)}
              placeholder={`Inherits: "${(setup.primaryTexts[0] ?? "").slice(0, 60)}..."`}
              className="min-h-[76px] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Headline Override</label>
            <Input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder={`Inherits: "${setup.headlines[0] ?? ""}"`}
              className="h-8 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">CTA Override</label>
              <select
                value={cta}
                onChange={(e) => setCta(e.target.value)}
                className="flex h-8 w-full rounded-control border border-input bg-background px-2 text-xs"
              >
                <option value="">Inherit ({setup.cta})</option>
                {MOCK_CTA_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Website URL Override</label>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Inherit global URL"
                className="h-8 text-xs"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={() => {
              onSave(item.id, {
                primaryTextOverride: undefined,
                headlineOverride: undefined,
                ctaOverride: undefined,
                websiteUrlOverride: undefined,
              });
              onClose();
            }}
          >
            Reset to Inherit
          </Button>
          <Button
            type="button"
            size="md"
            onClick={() => {
              onSave(item.id, {
                primaryTextOverride: primaryText.trim() || undefined,
                headlineOverride: headline.trim() || undefined,
                ctaOverride: cta || undefined,
                websiteUrlOverride: url.trim() || undefined,
              });
              onClose();
            }}
          >
            Save Override
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
