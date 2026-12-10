import type { AdSetupConfig, LaunchAdItem, LaunchViewMode, MockAdSet, MockMediaAsset } from "./types";

export function formatAdNameFromTemplate(
  template: string,
  media: MockMediaAsset,
  adSetName = "Broad",
  dateStr = "2026-12-10",
): string {
  const cleanTemplate = template.trim() || "{{creative_name}} | {{aspect_ratio}}";
  return cleanTemplate
    .replaceAll("{{creative_name}}", media.name)
    .replaceAll("{{aspect_ratio}}", media.aspectRatio)
    .replaceAll("{{date}}", dateStr)
    .replaceAll("{{adset_name}}", adSetName)
    .replaceAll("{{kind}}", media.kind.toUpperCase());
}

export function computeLaunchTotals(params: {
  viewMode: LaunchViewMode;
  adItems: readonly LaunchAdItem[];
  selectedAdSetIds: readonly string[];
  selectedTableRowIds?: readonly string[];
}): {
  creativeCount: number;
  adSetCount: number;
  totalAdsToCreate: number;
} {
  const { viewMode, adItems, selectedAdSetIds, selectedTableRowIds } = params;

  const activeItems =
    viewMode === "table" && selectedTableRowIds && selectedTableRowIds.length > 0
      ? adItems.filter((item) => selectedTableRowIds.includes(item.id))
      : adItems;

  if (activeItems.length === 0) {
    return {
      creativeCount: 0,
      adSetCount: selectedAdSetIds.length,
      totalAdsToCreate: 0,
    };
  }

  const distinctAdSets = new Set<string>();
  let totalAdsToCreate = 0;

  for (const item of activeItems) {
    const rowAdSets =
      viewMode === "table" && item.adSetIdsOverride && item.adSetIdsOverride.length > 0
        ? item.adSetIdsOverride
        : selectedAdSetIds;

    rowAdSets.forEach((id) => distinctAdSets.add(id));
    totalAdsToCreate += rowAdSets.length;
  }

  return {
    creativeCount: activeItems.length,
    adSetCount: distinctAdSets.size,
    totalAdsToCreate,
  };
}

export interface LaunchValidationIssue {
  field: "adSets" | "media" | "copy" | "url" | "utm";
  message: string;
}

export function validateLaunchReadiness(params: {
  viewMode: LaunchViewMode;
  adItems: readonly LaunchAdItem[];
  selectedAdSetIds: readonly string[];
  setup: AdSetupConfig;
  selectedTableRowIds?: readonly string[];
}): LaunchValidationIssue[] {
  const issues: LaunchValidationIssue[] = [];
  const totals = computeLaunchTotals(params);

  if (totals.creativeCount === 0) {
    issues.push({ field: "media", message: "Load at least one creative to launch." });
  }
  if (totals.adSetCount === 0) {
    issues.push({ field: "adSets", message: "Select at least one destination ad set." });
  }
  const hasPrimaryText = params.setup.primaryTexts.some((t) => t.trim().length > 0);
  if (!hasPrimaryText) {
    issues.push({ field: "copy", message: "Add primary text for your ads." });
  }
  if (!params.setup.websiteUrl.trim()) {
    issues.push({ field: "url", message: "Enter a destination website URL." });
  } else if (!/^https?:\/\/.+/i.test(params.setup.websiteUrl.trim())) {
    issues.push({ field: "url", message: "Website URL must start with http:// or https://." });
  }
  if (params.setup.utmParameters.trim().startsWith("?")) {
    issues.push({
      field: "utm",
      message: "Remove the leading '?' from URL parameters (Meta appends it automatically).",
    });
  }

  return issues;
}

export function formatCurrency(amount: number, currency: "USD" | "GBP" | "EUR"): string {
  const symbol = currency === "GBP" ? "£" : currency === "EUR" ? "€" : "$";
  return `${symbol}${amount.toLocaleString("en-US")}`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${mins}m ${rem}s`;
}

export function resolveAdSetNames(adSets: readonly MockAdSet[], ids: readonly string[]): string[] {
  const byId = new Map(adSets.map((item) => [item.id, item.name]));
  return ids.map((id) => byId.get(id)).filter((name): name is string => Boolean(name));
}
