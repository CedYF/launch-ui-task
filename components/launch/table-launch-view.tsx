"use client";

import * as React from "react";
import {
  ArrowDownToLine,
  Check,
  ChevronDown,
  Copy,
  Eye,
  Plus,
  Replace,
  Rocket,
  Save,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Checkbox, Switch } from "@/components/ui/primitives";
import { MOCK_CTA_OPTIONS } from "@/lib/mock/data";
import type { LaunchValidationIssue } from "@/lib/mock/launch-helpers";
import type {
  AdFormatType,
  AdLaunchStatus,
  AdSetupConfig,
  LaunchAdItem,
  MockAdSet,
} from "@/lib/mock/types";
import { cn } from "@/lib/utils";
import { MediaThumbnail } from "./media-thumbnail";

interface TableLaunchViewProps {
  adItems: LaunchAdItem[];
  adSets: MockAdSet[];
  selectedAdSetIds: string[];
  setup: AdSetupConfig;
  selectedRowIds: string[];
  onChangeSelectedRowIds: (ids: string[]) => void;
  onUpdateAdItem: (id: string, patch: Partial<LaunchAdItem>) => void;
  onBulkUpdateAdItems: (ids: string[], patch: Partial<LaunchAdItem>) => void;
  onDuplicateAdItem: (id: string) => void;
  onRemoveAdItem: (id: string) => void;
  onOpenLoadMedia: () => void;
  onOpenPreview: (item: LaunchAdItem) => void;
  onOpenSaveDraft: () => void;
  onLaunch: () => void;
  totalAdsToCreate: number;
  validationIssues: LaunchValidationIssue[];
  isLaunching: boolean;
}

const FORMAT_LABELS: Record<AdFormatType, string> = {
  single: "Single",
  carousel: "Carousel",
  multi_placement: "Multi-Place",
  flexible: "Flexible",
};

export function TableLaunchView({
  adItems,
  adSets,
  selectedAdSetIds,
  setup,
  selectedRowIds,
  onChangeSelectedRowIds,
  onUpdateAdItem,
  onBulkUpdateAdItems,
  onDuplicateAdItem,
  onRemoveAdItem,
  onOpenLoadMedia,
  onOpenPreview,
  onOpenSaveDraft,
  onLaunch,
  totalAdsToCreate,
  validationIssues,
  isLaunching,
}: TableLaunchViewProps) {
  const [showFindReplace, setShowFindReplace] = React.useState(false);
  const [findText, setFindText] = React.useState("");
  const [replaceText, setReplaceText] = React.useState("");
  const [visibleColumns, setVisibleColumns] = React.useState({
    format: true,
    adSets: true,
    primaryText: true,
    headline: true,
    cta: true,
    websiteUrl: true,
    status: true,
    enhancements: false,
  });

  const allSelected = adItems.length > 0 && selectedRowIds.length === adItems.length;
  const canLaunch = validationIssues.length === 0 && totalAdsToCreate > 0 && !isLaunching;

  const toggleAll = () => {
    onChangeSelectedRowIds(allSelected ? [] : adItems.map((i) => i.id));
  };

  const toggleRow = (id: string) => {
    onChangeSelectedRowIds(
      selectedRowIds.includes(id) ? selectedRowIds.filter((x) => x !== id) : [...selectedRowIds, id],
    );
  };

  const handleFillDownFromFirst = () => {
    if (adItems.length < 2) {
      toast.info("Need at least 2 rows to fill down.");
      return;
    }
    const source = adItems[0];
    const targetIds = adItems.slice(1).map((i) => i.id);
    onBulkUpdateAdItems(targetIds, {
      primaryTextOverride: source.primaryTextOverride ?? setup.primaryTexts[0] ?? "",
      headlineOverride: source.headlineOverride ?? setup.headlines[0] ?? "",
      ctaOverride: source.ctaOverride ?? setup.cta,
      websiteUrlOverride: source.websiteUrlOverride ?? setup.websiteUrl,
      adSetIdsOverride: source.adSetIdsOverride ?? selectedAdSetIds,
    });
    toast.success(`Filled copy, CTA, URL and ad sets from row 1 down to ${targetIds.length} rows`);
  };

  const handleFindReplace = () => {
    if (!findText) return;
    let count = 0;
    for (const item of adItems) {
      const currentName = item.adName;
      const currentPrimary = item.primaryTextOverride ?? setup.primaryTexts[0] ?? "";
      const currentHeadline = item.headlineOverride ?? setup.headlines[0] ?? "";
      const nextName = currentName.replaceAll(findText, replaceText);
      const nextPrimary = currentPrimary.replaceAll(findText, replaceText);
      const nextHeadline = currentHeadline.replaceAll(findText, replaceText);
      if (nextName !== currentName || nextPrimary !== currentPrimary || nextHeadline !== currentHeadline) {
        onUpdateAdItem(item.id, {
          adName: nextName,
          primaryTextOverride: nextPrimary,
          headlineOverride: nextHeadline,
        });
        count += 1;
      }
    }
    toast.success(count > 0 ? `Updated ${count} row(s)` : `No rows matched "${findText}"`);
  };

  return (
    <section className="mx-3 flex flex-col overflow-hidden rounded-panel border border-border bg-card shadow-[0_1px_2px_rgba(16,24,40,0.04)] md:mx-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider bg-surface-subtle/60 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" size="sm" variant="outline" onClick={onOpenLoadMedia} className="h-[30px] border-input">
            <Plus className="size-3.5 text-primary" />
            <span>Add Media Rows</span>
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={handleFillDownFromFirst} className="h-[30px] border-input">
            <ArrowDownToLine className="size-3.5 text-muted-foreground" />
            <span>Fill Down Row 1</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={showFindReplace ? "secondary" : "outline"}
            onClick={() => setShowFindReplace((v) => !v)}
            className="h-[30px] border-input"
          >
            <Replace className="size-3.5 text-muted-foreground" />
            <span>Find &amp; Replace</span>
          </Button>

          {selectedRowIds.length > 0 && (
            <div className="ml-1 flex items-center gap-1.5 rounded-control border border-primary/25 bg-accent px-2 py-1 text-xs">
              <span className="font-semibold text-primary">{selectedRowIds.length} selected</span>
              <button
                type="button"
                onClick={() => {
                  onBulkUpdateAdItems(selectedRowIds, { statusOverride: "PAUSED" });
                  toast.success("Set selected rows to PAUSED");
                }}
                className="cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-medium text-foreground hover:bg-background"
              >
                Set Paused
              </button>
              <button
                type="button"
                onClick={() => {
                  onBulkUpdateAdItems(selectedRowIds, { statusOverride: "ACTIVE" });
                  toast.success("Set selected rows to ACTIVE");
                }}
                className="cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-medium text-foreground hover:bg-background"
              >
                Set Active
              </button>
            </div>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="sm" variant="outline" className="h-[30px] border-input">
              <SlidersHorizontal className="size-3.5 text-muted-foreground" />
              <span>Columns</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Visible columns</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {(
              [
                ["format", "Ad Format"],
                ["adSets", "Destination Ad Set"],
                ["primaryText", "Primary Text"],
                ["headline", "Headline"],
                ["cta", "CTA"],
                ["websiteUrl", "Website URL"],
                ["status", "Status"],
                ["enhancements", "Enhancements"],
              ] as const
            ).map(([key, label]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={visibleColumns[key]}
                onCheckedChange={(checked) => setVisibleColumns((prev) => ({ ...prev, [key]: checked === true }))}
              >
                {label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Find & replace inline bar */}
      {showFindReplace && (
        <div className="flex flex-wrap items-center gap-2 border-b border-divider bg-accent/40 px-3 py-2 text-xs">
          <Input
            value={findText}
            onChange={(e) => setFindText(e.target.value)}
            placeholder="Find in ad names or copy..."
            className="h-7 w-52 bg-background text-xs"
          />
          <Input
            value={replaceText}
            onChange={(e) => setReplaceText(e.target.value)}
            placeholder="Replace with..."
            className="h-7 w-52 bg-background text-xs"
          />
          <Button type="button" size="sm" onClick={handleFindReplace} className="h-7 text-xs">
            Replace All
          </Button>
        </div>
      )}

      {/* Spreadsheet Grid — clean Radix dropdowns (no ugly native select triangles) */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-surface-subtle/60 text-[10.5px] font-semibold uppercase tracking-wider text-subtle-foreground">
              <th className="w-9 pl-3 pr-1 py-2.5">
                <Checkbox checked={allSelected} onCheckedChange={toggleAll} aria-label="Select all rows" />
              </th>
              <th className="w-12 px-1.5 py-2.5">Media</th>
              <th className="w-44 px-1.5 py-2.5">Ad Name</th>
              {visibleColumns.format && <th className="w-24 px-1.5 py-2.5">Format</th>}
              {visibleColumns.adSets && <th className="w-44 px-1.5 py-2.5">Destination Ad Set</th>}
              {visibleColumns.primaryText && <th className="w-44 px-1.5 py-2.5">Primary Text</th>}
              {visibleColumns.headline && <th className="w-36 px-1.5 py-2.5">Headline</th>}
              {visibleColumns.cta && <th className="w-28 px-1.5 py-2.5">CTA</th>}
              {visibleColumns.websiteUrl && <th className="w-40 px-1.5 py-2.5">Website URL</th>}
              {visibleColumns.status && <th className="w-24 px-1.5 py-2.5">Status</th>}
              {visibleColumns.enhancements && <th className="w-16 px-1.5 py-2.5 text-center">Adv+</th>}
              <th className="w-20 pl-1.5 pr-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-divider">
            {adItems.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-4 py-12 text-center text-muted-foreground">
                  No ad rows yet. Click <strong>Add Media Rows</strong> to load creatives into the launch grid.
                </td>
              </tr>
            ) : (
              adItems.map((item, idx) => {
                const isSelected = selectedRowIds.includes(item.id);
                const effectivePrimary = item.primaryTextOverride ?? setup.primaryTexts[0] ?? "";
                const effectiveHeadline = item.headlineOverride ?? setup.headlines[0] ?? "";
                const effectiveCta = item.ctaOverride ?? setup.cta;
                const effectiveUrl = item.websiteUrlOverride ?? setup.websiteUrl;
                const effectiveStatus: AdLaunchStatus = item.statusOverride ?? setup.launchStatus;
                const effectiveEnhancements = item.enhancementsOverride ?? setup.advantagePlusEnhancements;
                const rowAdSetId = item.adSetIdsOverride?.[0] ?? selectedAdSetIds[0] ?? "";
                const rowAdSetName =
                  adSets.find((a) => a.id === rowAdSetId)?.name ?? `Selected (${selectedAdSetIds.length})`;

                return (
                  <tr
                    key={item.id}
                    className={cn(
                      "transition-colors",
                      isSelected ? "bg-accent/55" : idx % 2 === 0 ? "bg-card" : "bg-surface-subtle/40",
                    )}
                  >
                    <td className="pl-3 pr-1 py-2">
                      <Checkbox checked={isSelected} onCheckedChange={() => toggleRow(item.id)} />
                    </td>
                    <td className="px-1.5 py-2">
                      <MediaThumbnail media={item.media} size="sm" showBadges={false} />
                    </td>
                    <td className="px-1.5 py-2">
                      <Input
                        value={item.adName}
                        onChange={(e) => onUpdateAdItem(item.id, { adName: e.target.value })}
                        className="h-7 px-2 text-xs"
                      />
                    </td>
                    {visibleColumns.format && (
                      <td className="px-1.5 py-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className="flex h-7 w-full cursor-pointer items-center justify-between gap-1 rounded-control border border-input bg-background px-2 text-xs font-medium text-foreground hover:border-border-strong"
                            >
                              <span className="truncate">{FORMAT_LABELS[item.format]}</span>
                              <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-36">
                            {(Object.keys(FORMAT_LABELS) as AdFormatType[]).map((fmt) => (
                              <DropdownMenuItem
                                key={fmt}
                                onClick={() => onUpdateAdItem(item.id, { format: fmt })}
                                className="justify-between"
                              >
                                <span>{FORMAT_LABELS[fmt]}</span>
                                {item.format === fmt && <Check className="size-3.5 text-primary" />}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    )}
                    {visibleColumns.adSets && (
                      <td className="px-1.5 py-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className="flex h-7 w-full max-w-[175px] cursor-pointer items-center justify-between gap-1 rounded-control border border-input bg-background px-2 text-left text-xs text-foreground hover:border-border-strong"
                            >
                              <span className="truncate">{rowAdSetName}</span>
                              <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-64">
                            <DropdownMenuItem
                              onClick={() => onUpdateAdItem(item.id, { adSetIdsOverride: undefined })}
                              className="justify-between"
                            >
                              <span>Use selected ({selectedAdSetIds.length})</span>
                              {!item.adSetIdsOverride && <Check className="size-3.5 text-primary" />}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {adSets.map((as) => (
                              <DropdownMenuItem
                                key={as.id}
                                onClick={() => onUpdateAdItem(item.id, { adSetIdsOverride: [as.id] })}
                                className="justify-between"
                              >
                                <span className="truncate">{as.name}</span>
                                {item.adSetIdsOverride?.[0] === as.id && <Check className="size-3.5 text-primary" />}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    )}
                    {visibleColumns.primaryText && (
                      <td className="px-1.5 py-2">
                        <Input
                          value={effectivePrimary}
                          onChange={(e) => onUpdateAdItem(item.id, { primaryTextOverride: e.target.value })}
                          className="h-7 px-2 text-xs"
                        />
                      </td>
                    )}
                    {visibleColumns.headline && (
                      <td className="px-1.5 py-2">
                        <Input
                          value={effectiveHeadline}
                          onChange={(e) => onUpdateAdItem(item.id, { headlineOverride: e.target.value })}
                          className="h-7 px-2 text-xs"
                        />
                      </td>
                    )}
                    {visibleColumns.cta && (
                      <td className="px-1.5 py-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className="flex h-7 w-full cursor-pointer items-center justify-between gap-1 whitespace-nowrap rounded-control border border-input bg-background px-2 text-xs font-medium text-foreground hover:border-border-strong"
                            >
                              <span className="truncate">{effectiveCta}</span>
                              <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-40">
                            {MOCK_CTA_OPTIONS.map((c) => (
                              <DropdownMenuItem
                                key={c}
                                onClick={() => onUpdateAdItem(item.id, { ctaOverride: c })}
                                className="justify-between"
                              >
                                <span>{c}</span>
                                {effectiveCta === c && <Check className="size-3.5 text-primary" />}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    )}
                    {visibleColumns.websiteUrl && (
                      <td className="px-1.5 py-2">
                        <Input
                          value={effectiveUrl}
                          onChange={(e) => onUpdateAdItem(item.id, { websiteUrlOverride: e.target.value })}
                          className="h-7 px-2 font-mono text-[11px]"
                        />
                      </td>
                    )}
                    {visibleColumns.status && (
                      <td className="px-1.5 py-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className={cn(
                                "flex h-7 w-full cursor-pointer items-center justify-between gap-1 whitespace-nowrap rounded-control border border-input bg-background px-2 text-xs font-medium hover:border-border-strong",
                                effectiveStatus === "PAUSED" ? "text-amber-600" : "text-emerald-600",
                              )}
                            >
                              <span>{effectiveStatus === "PAUSED" ? "Paused" : "Active"}</span>
                              <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-28">
                            {(["PAUSED", "ACTIVE"] as const).map((st) => (
                              <DropdownMenuItem
                                key={st}
                                onClick={() => onUpdateAdItem(item.id, { statusOverride: st })}
                                className="justify-between"
                              >
                                <span>{st === "PAUSED" ? "Paused" : "Active"}</span>
                                {effectiveStatus === st && <Check className="size-3.5 text-primary" />}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    )}
                    {visibleColumns.enhancements && (
                      <td className="px-1.5 py-2 text-center">
                        <Switch
                          checked={effectiveEnhancements}
                          onCheckedChange={(checked) => onUpdateAdItem(item.id, { enhancementsOverride: checked })}
                        />
                      </td>
                    )}
                    <td className="pl-1.5 pr-3 py-2 text-right">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onOpenPreview(item)}
                          className="cursor-pointer rounded-control p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          title="Preview ad"
                        >
                          <Eye className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateAdItem(item.id)}
                          className="cursor-pointer rounded-control p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          title="Duplicate row"
                        >
                          <Copy className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveAdItem(item.id)}
                          className="cursor-pointer rounded-control p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          title="Delete row"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer action bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-divider bg-card px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Button type="button" variant="outline" size="md" onClick={onOpenSaveDraft} className="h-[34px] border-input">
            <Save className="size-3.5 text-muted-foreground" />
            <span>Save Draft</span>
          </Button>
          <span>
            {selectedRowIds.length > 0
              ? `Launching ${selectedRowIds.length} selected row(s)`
              : `Launching all ${adItems.length} row(s)`}
          </span>
        </div>

        <Button type="button" size="md" disabled={!canLaunch} onClick={onLaunch} className="h-[34px] gap-2 px-4 font-semibold">
          <span>
            {isLaunching ? "Launching..." : `Launch ${totalAdsToCreate} ${totalAdsToCreate === 1 ? "Ad" : "Ads"}`}
          </span>
          <Rocket className="size-3.5" />
        </Button>
      </div>
    </section>
  );
}
