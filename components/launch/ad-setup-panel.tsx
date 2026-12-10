"use client";

import * as React from "react";
import {
  Activity,
  Braces,
  Check,
  ChevronDown,
  ClipboardPaste,
  Plus,
  Settings,
  Sparkle,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input, Textarea } from "@/components/ui/input";
import { Checkbox, Switch, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/primitives";
import { MOCK_CTA_OPTIONS } from "@/lib/mock/data";
import { formatAdNameFromTemplate } from "@/lib/mock/launch-helpers";
import type { AdSetupConfig, CopyTemplate, MockAdAccount, MockMediaAsset } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

interface AdSetupPanelProps {
  account: MockAdAccount;
  setup: AdSetupConfig;
  templates: CopyTemplate[];
  sampleMedia?: MockMediaAsset;
  onChangeSetup: (patch: Partial<AdSetupConfig>) => void;
  onApplyTemplate: (template: CopyTemplate) => void;
  onOpenSaveTemplate: () => void;
  onOpenAccountSettings: () => void;
  onReapplyNaming: () => void;
}

const UTM_DYNAMIC_TOKENS = [
  { label: "Campaign name", token: "{{campaign.name}}" },
  { label: "Ad set name", token: "{{adset.name}}" },
  { label: "Ad name", token: "{{ad.name}}" },
  { label: "Placement", token: "{{placement}}" },
  { label: "Site source", token: "{{site_source_name}}" },
] as const;

const NAMING_TOKENS = [
  "{{creative_name}}",
  "{{aspect_ratio}}",
  "{{adset_name}}",
  "{{date}}",
  "{{kind}}",
] as const;

const AI_HOOK_IDEAS = [
  "Stop overheating at 3 AM. Our breathable bamboo Cloud Duvet regulates temperature naturally — backed by a 100-night sleep trial.",
  "Why 42,000+ former hot sleepers refuse to go back to down duvets. Crisp hotel feel, zero clumping, machine washable.",
  "Upgrade your sleep in 60 seconds. Try the Northstar Cloud Duvet risk-free for 100 nights with free 2-day delivery.",
];

export function AdSetupPanel({
  account,
  setup,
  templates,
  sampleMedia,
  onChangeSetup,
  onApplyTemplate,
  onOpenSaveTemplate,
  onOpenAccountSettings,
  onReapplyNaming,
}: AdSetupPanelProps) {
  const [showDescription, setShowDescription] = React.useState(false);
  const [showNamingDrawer, setShowNamingDrawer] = React.useState(false);
  const [showAdditionalTracking, setShowAdditionalTracking] = React.useState(false);
  const [offlineEventsEnabled, setOfflineEventsEnabled] = React.useState(true);
  const [appEventsEnabled, setAppEventsEnabled] = React.useState(false);

  const utmHasLeadingQuestionMark = setup.utmParameters.trim().startsWith("?");

  const updateListField = (field: "primaryTexts" | "headlines" | "descriptions", index: number, value: string) => {
    const next = [...setup[field]];
    next[index] = value;
    onChangeSetup({ [field]: next });
  };

  const addListField = (field: "primaryTexts" | "headlines" | "descriptions", initial = "") => {
    if (setup[field].length >= 5) {
      toast.info("Meta supports up to 5 text variations per ad.");
      return;
    }
    onChangeSetup({ [field]: [...setup[field], initial] });
  };

  const removeListField = (field: "primaryTexts" | "headlines" | "descriptions", index: number) => {
    if (setup[field].length <= 1) return;
    onChangeSetup({ [field]: setup[field].filter((_, i) => i !== index) });
  };

  const handleGenerateCopy = () => {
    const suggestion = AI_HOOK_IDEAS[setup.primaryTexts.length % AI_HOOK_IDEAS.length];
    if (setup.primaryTexts.length >= 5) {
      toast.info("Maximum 5 primary text variations reached");
      return;
    }
    onChangeSetup({ primaryTexts: [...setup.primaryTexts, suggestion] });
    toast.success("Generated AI copy variation");
  };

  const handlePasteField = async (field: "primaryTexts" | "headlines") => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.info("Clipboard is empty");
        return;
      }
      const lines = text
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5);
      onChangeSetup({ [field]: lines });
      toast.success(`Pasted ${lines.length} variation(s)`);
    } catch {
      toast.info("Paste directly into the field with ⌘V");
    }
  };

  return (
    <section
      id="ad-setup-card"
      aria-labelledby="ad-setup-heading"
      className="flex flex-col gap-3 rounded-panel border border-border bg-card p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      {/* Header: Ad Setup + gear | Generate copy + Enhancements icon + Load Copy split button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h2 id="ad-setup-heading" className="text-[15px] font-semibold leading-6 tracking-[-0.01em] text-foreground">
            Ad Setup
          </h2>
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setShowNamingDrawer((v) => !v)}
                  aria-label="Open Launch Settings"
                  className={cn(
                    "flex size-6 cursor-pointer items-center justify-center rounded-control text-subtle-foreground transition-colors hover:bg-muted hover:text-foreground",
                    showNamingDrawer && "bg-accent text-primary",
                  )}
                >
                  <Settings className="size-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Naming convention &amp; launch settings</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGenerateCopy}
            className="h-[30px] px-2.5 text-xs font-semibold"
          >
            Generate copy
          </Button>

          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const next = !setup.advantagePlusEnhancements;
                    onChangeSetup({ advantagePlusEnhancements: next });
                    toast.info(`Creative enhancements ${next ? "enabled" : "turned off"}`);
                  }}
                  aria-label={`Creative enhancements, ${setup.advantagePlusEnhancements ? "on" : "off"}`}
                  className={cn(
                    "relative h-[30px] w-7 px-0 text-xs font-medium",
                    !setup.advantagePlusEnhancements && "text-subtle-foreground hover:text-foreground",
                  )}
                >
                  <Sparkle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {!setup.advantagePlusEnhancements && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-current"
                    />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Creative enhancements: {setup.advantagePlusEnhancements ? "On" : "Off"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="inline-flex items-center rounded-md">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-[30px] rounded-r-none border-r-0 px-2.5 text-xs font-medium"
                >
                  Load Copy
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel>Saved Copy Templates</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {templates.map((tpl) => (
                  <DropdownMenuItem
                    key={tpl.id}
                    onClick={() => onApplyTemplate(tpl)}
                    className="flex flex-col items-start gap-0.5 py-2"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-medium text-foreground">{tpl.name}</span>
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        {tpl.category}
                      </span>
                    </div>
                    <p className="line-clamp-1 text-[11px] text-subtle-foreground">{tpl.headlines[0]}</p>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="More copy actions"
                  className="h-[30px] rounded-l-none px-1.5 text-subtle-foreground hover:text-foreground"
                >
                  <ChevronDown className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={onOpenSaveTemplate}>Save current as template</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowNamingDrawer(true)}>Edit naming convention</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    onChangeSetup({ primaryTexts: [""], headlines: [""], descriptions: [""], selectedTemplateId: null });
                    toast.info("Cleared copy fields");
                  }}
                  className="text-destructive focus:text-destructive"
                >
                  Clear all copy
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Expandable Naming Convention & Launch Settings drawer */}
      {showNamingDrawer && (
        <div className="space-y-2.5 rounded-lg border border-border bg-surface-subtle p-3">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Tag className="size-3.5 text-primary" />
              Ad Naming Convention
            </label>
            <button
              type="button"
              onClick={onReapplyNaming}
              className="cursor-pointer text-[11px] font-medium text-primary hover:underline"
            >
              Apply to loaded ads
            </button>
          </div>
          <Input
            value={setup.namingTemplate}
            onChange={(e) => onChangeSetup({ namingTemplate: e.target.value })}
            className="h-8 bg-background font-mono text-[11.5px]"
          />
          <div className="flex flex-wrap items-center gap-1">
            {NAMING_TOKENS.map((token) => (
              <button
                key={token}
                type="button"
                onClick={() =>
                  onChangeSetup({
                    namingTemplate: setup.namingTemplate ? `${setup.namingTemplate} | ${token}` : token,
                  })
                }
                className="cursor-pointer rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground hover:border-primary/40 hover:text-primary"
              >
                {token}
              </button>
            ))}
          </div>
          {sampleMedia && (
            <p className="truncate text-[11px] text-subtle-foreground">
              Preview:{" "}
              <span className="font-mono text-foreground">
                {formatAdNameFromTemplate(setup.namingTemplate, sampleMedia)}
              </span>
            </p>
          )}
          <div className="flex items-center justify-between border-t border-divider pt-2 text-xs">
            <span className="text-muted-foreground">Multi-Advertiser Ads</span>
            <Switch
              checked={setup.multiAdvertiserAds}
              onCheckedChange={(checked) => onChangeSetup({ multiAdvertiserAds: checked })}
            />
          </div>
        </div>
      )}

      {/* Primary Text */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold leading-4 text-muted-foreground">Primary Text</label>
        <div className="space-y-2">
          {setup.primaryTexts.map((text, idx) => (
            <div key={idx} className="relative">
              <Textarea
                value={text}
                onChange={(e) => updateListField("primaryTexts", idx, e.target.value)}
                placeholder="Write primary text..."
                rows={1}
                className="min-h-[44px] pr-8 text-[13px] leading-[1.45]"
              />
              {setup.primaryTexts.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeListField("primaryTexts", idx)}
                  aria-label={`Remove primary text ${idx + 1}`}
                  className="absolute right-2 top-2 cursor-pointer rounded-control p-1 text-subtle-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => addListField("primaryTexts")}
            className="cursor-pointer text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Add more primary texts
          </button>
          <button
            type="button"
            onClick={() => void handlePasteField("primaryTexts")}
            aria-label="Paste primary texts from clipboard"
            title="Paste variations from clipboard"
            className="cursor-pointer rounded p-0.5 text-subtle-foreground hover:bg-muted hover:text-foreground"
          >
            <ClipboardPaste className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Headline + Add description */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold leading-4 text-muted-foreground">Headline</label>
        <div className="space-y-1.5">
          {setup.headlines.map((headline, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <Input
                value={headline}
                onChange={(e) => updateListField("headlines", idx, e.target.value)}
                placeholder="Write headline..."
                className="h-9 text-[13px]"
              />
              {setup.headlines.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeListField("headlines", idx)}
                  aria-label="Remove headline"
                  className="cursor-pointer rounded-control p-1 text-subtle-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => addListField("headlines")}
            className="cursor-pointer text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Add more headlines
          </button>
          <button
            type="button"
            onClick={() => void handlePasteField("headlines")}
            aria-label="Paste headlines from clipboard"
            title="Paste headlines from clipboard"
            className="cursor-pointer rounded p-0.5 text-subtle-foreground hover:bg-muted hover:text-foreground"
          >
            <ClipboardPaste className="size-3.5" />
          </button>
        </div>

        {showDescription ? (
          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-muted-foreground">Description</label>
              <button
                type="button"
                onClick={() => setShowDescription(false)}
                className="cursor-pointer text-[11px] text-subtle-foreground hover:text-foreground"
              >
                Hide
              </button>
            </div>
            <Input
              value={setup.descriptions[0] ?? ""}
              onChange={(e) => updateListField("descriptions", 0, e.target.value)}
              placeholder="Optional description text"
              className="h-9 text-[13px]"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowDescription(true)}
            className="inline-flex cursor-pointer items-center gap-1 pt-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Plus className="size-3" />
            <span>Add description</span>
          </button>
        )}
      </div>

      {/* Call to Action + Launch ads as Active/Paused */}
      <div className="flex flex-wrap items-end justify-between gap-3 pt-0.5">
        <div className="min-w-[180px] flex-1 space-y-1.5">
          <label className="block text-[11px] font-semibold leading-4 text-muted-foreground">Call to Action</label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-input bg-background px-[11px] text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <span className="truncate">{setup.cta}</span>
                <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {MOCK_CTA_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => onChangeSetup({ cta: option })}
                  className="flex items-center justify-between"
                >
                  <span>{option}</span>
                  {setup.cta === option && <Check className="size-3.5 text-primary" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-col items-end">
          <span className="mb-[2px] block text-[11px] font-semibold leading-4 text-muted-foreground">
            Launch ads as
          </span>
          <div className="flex h-9 items-center gap-2">
            <button
              type="button"
              onClick={onOpenAccountSettings}
              aria-label="Ad creation settings"
              title="Ad creation defaults"
              className="cursor-pointer rounded p-1 text-subtle-foreground hover:bg-muted hover:text-foreground"
            >
              <Settings className="size-3.5" />
            </button>
            <Switch
              checked={setup.launchStatus === "ACTIVE"}
              onCheckedChange={(checked) => onChangeSetup({ launchStatus: checked ? "ACTIVE" : "PAUSED" })}
              className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-amber-500"
            />
            <span
              className={cn(
                "min-w-[44px] text-[13px] font-medium",
                setup.launchStatus === "PAUSED" ? "text-amber-600 dark:text-amber-400" : "text-foreground",
              )}
            >
              {setup.launchStatus === "ACTIVE" ? "Active" : "Paused"}
            </span>
          </div>
        </div>
      </div>

      {/* Web Link + Source URL sparkle button */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold leading-4 text-muted-foreground">Web Link</label>
        <div className="flex items-center gap-1.5">
          <Input
            value={setup.websiteUrl}
            onChange={(e) => onChangeSetup({ websiteUrl: e.target.value })}
            placeholder="Enter URL or select from suggestions"
            className="h-9 flex-1 text-[13px]"
          />
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => toast.info("Source URL auto-mapping uses the creative filename")}
                  aria-label="Add a Source URL"
                  className="size-9 shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <Sparkles className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Add a Source URL mapping</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Side-by-side UTM Parameters (with {} dynamic token picker) + Display Link — flex wrapper prevents text/icon overlap */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="space-y-1.5 sm:col-span-8">
          <label className="block text-[11px] font-semibold leading-4 text-muted-foreground">UTM Parameters</label>
          <div
            className={cn(
              "flex h-9 items-center rounded-control border border-input bg-background pl-3 pr-1.5 shadow-2xs transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20",
              utmHasLeadingQuestionMark && "border-destructive",
            )}
          >
            <input
              type="text"
              value={setup.utmParameters}
              onChange={(e) => onChangeSetup({ utmParameters: e.target.value })}
              placeholder="utm_source=meta&utm_medium=paid_social"
              className="min-w-0 flex-1 bg-transparent text-[12.5px] text-foreground placeholder:text-subtle-foreground focus:outline-none"
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Insert dynamic UTM parameter"
                  title="Insert dynamic UTM parameter"
                  className="ml-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Braces className="size-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>Dynamic Parameters</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {UTM_DYNAMIC_TOKENS.map((item) => (
                  <DropdownMenuItem
                    key={item.token}
                    onClick={() => {
                      const sep = setup.utmParameters && !setup.utmParameters.endsWith("&") ? "&" : "";
                      onChangeSetup({
                        utmParameters: `${setup.utmParameters}${sep}param=${item.token}`,
                      });
                    }}
                    className="flex items-center justify-between gap-2"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] text-subtle-foreground">{item.token}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {utmHasLeadingQuestionMark && (
            <p className="text-[11px] text-destructive">Remove leading &ldquo;?&rdquo; from UTM parameters.</p>
          )}
        </div>

        <div className="space-y-1.5 sm:col-span-4">
          <label className="block text-[11px] font-semibold leading-4 text-muted-foreground">Display Link</label>
          <Input
            value={setup.displayLink}
            onChange={(e) => onChangeSetup({ displayLink: e.target.value })}
            placeholder="Enter display link"
            className="h-9 text-[13px]"
          />
        </div>
      </div>

      {/* Pixel & Additional tracking row */}
      <div className="space-y-2 border-t border-divider pt-2 text-[11.5px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-subtle-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
              <Activity className="size-3.5" />
              Pixel
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {account.pixelName}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowAdditionalTracking((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
          >
            <span>Additional tracking</span>
            <ChevronDown className={cn("size-3 transition-transform", showAdditionalTracking && "rotate-180")} />
          </button>
        </div>

        {showAdditionalTracking && (
          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-surface-subtle px-3 py-2 text-xs">
            <label className="flex cursor-pointer items-center gap-2">
              <Checkbox checked={offlineEventsEnabled} onCheckedChange={(c) => setOfflineEventsEnabled(c === true)} />
              <span>Offline Events · Northstar Store</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <Checkbox checked={appEventsEnabled} onCheckedChange={(c) => setAppEventsEnabled(c === true)} />
              <span>App Events · Northstar Sleep</span>
            </label>
          </div>
        )}
      </div>
    </section>
  );
}
