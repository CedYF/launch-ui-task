"use client";

import * as React from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Eye,
  FolderOpen,
  Layers,
  LayoutGrid,
  MoreHorizontal,
  Plus,
  Rocket,
  Save,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/primitives";
import type { LaunchValidationIssue } from "@/lib/mock/launch-helpers";
import type { AdFormatType, LaunchAdItem } from "@/lib/mock/types";
import { cn } from "@/lib/utils";
import { MediaThumbnail } from "./media-thumbnail";

interface AdsGalleryPanelProps {
  adItems: LaunchAdItem[];
  defaultFormat: AdFormatType;
  onChangeDefaultFormat: (format: AdFormatType) => void;
  onOpenLoadMedia: () => void;
  onDropLocalFiles: (files: FileList) => void;
  onUpdateAdItem: (id: string, patch: Partial<LaunchAdItem>) => void;
  onDuplicateAdItem: (id: string) => void;
  onRemoveAdItem: (id: string) => void;
  onClearAllAds: () => void;
  onOpenPerAdOverride: (item: LaunchAdItem) => void;
  onOpenPreview: (item?: LaunchAdItem) => void;
  onOpenSaveDraft: () => void;
  onOpenSchedule: () => void;
  onLaunch: () => void;
  totalAdsToCreate: number;
  selectedAdSetCount: number;
  validationIssues: LaunchValidationIssue[];
  isLaunching: boolean;
}

const FORMAT_OPTIONS: {
  id: AdFormatType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "single", label: "Single Image / Video", description: "One creative per ad", icon: LayoutGrid },
  { id: "carousel", label: "Carousel", description: "Multiple swipeable cards", icon: Layers },
  { id: "multi_placement", label: "Multi-Placement", description: "Pair 9:16 + 4:5 ratios", icon: SlidersHorizontal },
  { id: "flexible", label: "Flexible Ad", description: "Meta mixes assets dynamically", icon: Sparkles },
];

export function AdsGalleryPanel({
  adItems,
  defaultFormat,
  onChangeDefaultFormat,
  onOpenLoadMedia,
  onDropLocalFiles,
  onUpdateAdItem,
  onDuplicateAdItem,
  onRemoveAdItem,
  onClearAllAds,
  onOpenPerAdOverride,
  onOpenPreview,
  onOpenSaveDraft,
  onOpenSchedule,
  onLaunch,
  totalAdsToCreate,
  validationIssues,
  isLaunching,
}: AdsGalleryPanelProps) {
  const [isDraggingOver, setIsDraggingOver] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const canLaunch = validationIssues.length === 0 && totalAdsToCreate > 0 && !isLaunching;
  const activeFormat = FORMAT_OPTIONS.find((f) => f.id === defaultFormat) ?? FORMAT_OPTIONS[0];

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onDropLocalFiles(e.dataTransfer.files);
    }
  };

  return (
    <section
      aria-labelledby="ads-panel-heading"
      className="flex min-h-[460px] flex-col overflow-hidden rounded-panel border border-border bg-card shadow-[0_1px_2px_rgba(16,24,40,0.04)] lg:sticky lg:top-4 lg:self-stretch lg:max-h-[calc(100dvh-6rem)]"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="sr-only"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onDropLocalFiles(e.target.files);
            e.target.value = "";
          }
        }}
      />

      {/* Header: Ads + count pill (+ Clear all when >0) on left; Ad type dropdown on right */}
      <div className="flex shrink-0 items-center justify-between gap-2 p-3">
        <div className="flex items-center gap-2">
          <h2 id="ads-panel-heading" className="text-[15px] font-semibold leading-6 tracking-[-0.01em] text-foreground">
            Ads
          </h2>
          <span className="rounded-md bg-muted px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-muted-foreground">
            {adItems.length}
          </span>
          {adItems.length > 0 && (
            <button
              type="button"
              onClick={onClearAllAds}
              className="ml-1 inline-flex h-6 cursor-pointer items-center gap-1 rounded-control px-2 text-xs font-medium text-subtle-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <X className="size-3" />
              <span>Clear all</span>
            </button>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-control px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <LayoutGrid className="size-3.5 text-primary" />
              <span>{defaultFormat === "single" ? "Ad type" : activeFormat.label}</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            {FORMAT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = defaultFormat === opt.id;
              return (
                <DropdownMenuItem
                  key={opt.id}
                  onClick={() => onChangeDefaultFormat(opt.id)}
                  className="flex items-start gap-2.5 py-2"
                >
                  <Icon className={cn("mt-0.5 size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{opt.label}</p>
                    <p className="text-[11px] text-subtle-foreground">{opt.description}</p>
                  </div>
                  {active && <Check className="mt-1 size-3.5 text-primary" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Media area — matches MediaDisplay polaroid cards when populated, EmptySelectedMediaContent when empty */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onOpenLoadMedia();
          }
        }}
        className={cn(
          "mb-3 flex-1 overflow-y-auto rounded-[10px] border transition-colors",
          adItems.length === 0
            ? "mx-3 flex flex-col items-center justify-center border-dashed border-[#D5D8DE] bg-surface-subtle p-6 hover:border-[#3B82F6] hover:bg-[#F7FAFF] dark:border-border dark:hover:bg-primary/5 cursor-pointer"
            : "mx-1 border-transparent bg-transparent px-1 pt-0 pb-3 cursor-pointer",
          isDraggingOver && "border-primary bg-primary/5 ring-2 ring-inset ring-primary/30",
        )}
      >
        {adItems.length === 0 ? (
          <div className="group mx-auto my-auto flex h-full w-full flex-col items-center justify-center gap-3 px-4 py-7 text-center">
            {/* Stacked-media illustration with 0 badge */}
            <div className="size-20 transition-transform duration-500 group-hover:scale-105">
              <svg viewBox="0 0 128 96" className="h-full w-full" aria-hidden="true">
                <g opacity="0.35">
                  <rect x="24" y="20" width="80" height="56" rx="4" fill="#E5E7EB" stroke="#D1D5DB" strokeWidth="2" />
                  <rect x="32" y="12" width="64" height="48" rx="4" fill="#F3F4F6" stroke="#D1D5DB" strokeWidth="2" />
                  <rect x="40" y="4" width="48" height="40" rx="4" fill="white" stroke="#D1D5DB" strokeWidth="2" />
                  <circle cx="64" cy="24" r="8" fill="#E5E7EB" />
                  <path d="M52 36 L64 24 L76 36" stroke="#D1D5DB" strokeWidth="2" fill="none" />
                </g>
                <circle cx="64" cy="70" r="12" fill="#F3F4F6" stroke="#D1D5DB" strokeWidth="2" />
                <text x="64" y="75" textAnchor="middle" fontSize="14" fill="#6B7280" className="font-mono">
                  0
                </text>
              </svg>
            </div>

            <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">No media assets selected</h3>

            <Button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenLoadMedia();
              }}
              className="h-8 gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold"
            >
              <Plus className="size-3.5" strokeWidth={2.25} />
              Load Media
            </Button>

            <div className="flex flex-row items-center justify-center gap-2">
              <span className="w-24 border-b border-dashed border-border-strong sm:w-32" />
              <span className="text-xs text-subtle-foreground">or</span>
              <span className="w-24 border-b border-dashed border-border-strong sm:w-32" />
            </div>

            <div className="text-[12.5px] text-subtle-foreground">Drag and drop to upload</div>

            <div className="z-10 flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="h-8 gap-1.5 rounded-lg px-[13px] text-[13px] [&_svg]:text-muted-foreground"
              >
                <Upload className="size-3.5" />
                Upload New
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenLoadMedia();
                }}
                className="h-8 gap-1.5 rounded-lg px-[13px] text-[13px] [&_svg]:text-muted-foreground"
              >
                <FolderOpen className="size-3.5" />
                Upload Folder
              </Button>
            </div>
          </div>
        ) : (
          /* Polaroid-style flex-wrap creative cards */
          <div
            className="relative flex flex-wrap content-start gap-1"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                onOpenLoadMedia();
              }
            }}
          >
            {adItems.map((item) => {
              const hasOverrides = Boolean(
                item.primaryTextOverride || item.headlineOverride || item.ctaOverride || item.websiteUrlOverride,
              );
              return (
                <div
                  key={item.id}
                  onClick={(e) => e.stopPropagation()}
                  className="group relative m-1 h-fit w-28 sm:w-32 xl:w-36 rounded-lg border border-border bg-card p-1.5 shadow-lg shadow-black/10 transition-colors hover:border-border-strong"
                >
                  {/* Top-left remove button */}
                  <button
                    type="button"
                    onClick={() => onRemoveAdItem(item.id)}
                    aria-label={`Remove ${item.adName}`}
                    className="absolute left-1.5 top-1.5 z-20 flex size-4 cursor-pointer items-center justify-center rounded-sm bg-red-500 text-white opacity-90 transition-opacity hover:bg-red-600 hover:opacity-100"
                  >
                    <X className="size-3" strokeWidth={2.5} />
                  </button>

                  {/* Top-right overflow menu on hover */}
                  <div className="absolute right-1.5 top-1.5 z-20 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          aria-label={`More actions for ${item.adName}`}
                          className="flex size-5 cursor-pointer items-center justify-center rounded-sm bg-black/65 text-white backdrop-blur-xs hover:bg-black/85"
                        >
                          <MoreHorizontal className="size-3.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={() => onOpenPreview(item)}>
                          <Eye className="size-3.5" />
                          Preview ad
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onOpenPerAdOverride(item)}>
                          <SlidersHorizontal className="size-3.5" />
                          Customize copy
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDuplicateAdItem(item.id)}>
                          <Copy className="size-3.5" />
                          Duplicate
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Clickable photo opens Preview — clean edge-to-edge photo (no overlapping top-left ratio badge) */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onOpenPreview(item)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onOpenPreview(item);
                      }
                    }}
                    className="relative cursor-pointer overflow-hidden rounded-sm"
                  >
                    <MediaThumbnail media={item.media} size="md" showBadges={false} className="rounded-sm" />
                    {item.media.durationSec && (
                      <span className="pointer-events-none absolute bottom-1 right-1 rounded bg-black/65 px-1 py-0.5 font-mono text-[9.5px] font-medium tabular-nums text-white">
                        0:{String(item.media.durationSec).padStart(2, "0")}
                      </span>
                    )}
                    {hasOverrides && (
                      <span className="absolute bottom-1 left-1 rounded bg-primary/90 px-1 py-0.5 text-[9px] font-semibold text-white">
                        Custom
                      </span>
                    )}
                  </div>

                  {/* Compact inline editable material/ad name directly under photo */}
                  <div className="mt-1 rounded-b border border-transparent bg-card px-0.5 transition-colors hover:border-b-blue-500">
                    <input
                      type="text"
                      value={item.adName}
                      onChange={(e) => onUpdateAdItem(item.id, { adName: e.target.value })}
                      aria-label="Ad name"
                      title={item.adName}
                      className="w-full truncate bg-transparent text-[11.5px] font-medium leading-[1.3] text-foreground focus:outline-none"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom action bar: clean breathing room even at 1280px */}
      <div className="sticky bottom-0 z-20 flex shrink-0 flex-nowrap items-center gap-1.5 border-t border-divider bg-card px-3 py-2.5">
        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={adItems.length === 0}
          onClick={() => onOpenPreview(adItems[0])}
          className="h-[34px] shrink-0 gap-1.5 rounded-lg border-input px-2.5 text-[12.5px] [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
        >
          <Eye className="size-3.5" />
          <span>Preview</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onOpenSaveDraft}
          className="h-[34px] shrink-0 gap-1.5 rounded-lg border-input px-2.5 text-[12.5px] [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
        >
          <Save className="size-3.5" />
          <span>Save</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onOpenSchedule}
          className="h-[34px] shrink-0 gap-1.5 rounded-lg border-input px-2.5 text-[12.5px] [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
        >
          <Calendar className="size-3.5" />
          <span>Schedule</span>
        </Button>

        {validationIssues.length > 0 && (
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex size-[34px] shrink-0 cursor-help items-center justify-center rounded-lg bg-warning text-warning-foreground">
                  <AlertCircle className="size-4" />
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs space-y-1">
                {validationIssues.map((issue) => (
                  <p key={issue.field}>• {issue.message}</p>
                ))}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        <Button
          type="button"
          size="md"
          disabled={!canLaunch}
          onClick={onLaunch}
          className="h-[34px] min-w-0 flex-1 gap-1.5 whitespace-nowrap rounded-lg px-3 text-[13px] font-semibold"
        >
          <span>
            {isLaunching
              ? "Launching..."
              : totalAdsToCreate > 0
                ? `Launch ${totalAdsToCreate} ${totalAdsToCreate === 1 ? "Ad" : "Ads"}`
                : "Launch Ads"}
          </span>
          <Rocket className="size-3.5 shrink-0" />
        </Button>
      </div>
    </section>
  );
}
