import { describe, expect, it } from "vitest";
import { INITIAL_AD_ITEMS, INITIAL_AD_SETUP, MOCK_MEDIA_LIBRARY } from "./data";
import {
  computeLaunchTotals,
  formatAdNameFromTemplate,
  formatCurrency,
  formatDuration,
  validateLaunchReadiness,
} from "./launch-helpers";

describe("launch-helpers", () => {
  it("formats ad names from naming templates", () => {
    const media = MOCK_MEDIA_LIBRARY[0];
    const result = formatAdNameFromTemplate("{{creative_name}} | {{aspect_ratio}} | {{kind}}", media);
    expect(result).toBe("UGC_Hook01_MorningStretch_9x16 | 9:16 | VIDEO");
  });

  it("computes gallery launch totals across selected ad sets", () => {
    const totals = computeLaunchTotals({
      viewMode: "gallery",
      adItems: INITIAL_AD_ITEMS,
      selectedAdSetIds: ["as_101", "as_102"],
    });
    expect(totals).toEqual({
      creativeCount: 3,
      adSetCount: 2,
      totalAdsToCreate: 6,
    });
  });

  it("respects selected rows and per-row ad set overrides in table mode", () => {
    const items = [
      { ...INITIAL_AD_ITEMS[0], adSetIdsOverride: ["as_101"] },
      { ...INITIAL_AD_ITEMS[1], adSetIdsOverride: ["as_102", "as_103"] },
    ];
    const totals = computeLaunchTotals({
      viewMode: "table",
      adItems: items,
      selectedAdSetIds: ["as_101"],
      selectedTableRowIds: [items[1].id],
    });
    expect(totals).toEqual({
      creativeCount: 1,
      adSetCount: 2,
      totalAdsToCreate: 2,
    });
  });

  it("flags leading question mark in UTM parameters and missing ad sets", () => {
    const issues = validateLaunchReadiness({
      viewMode: "gallery",
      adItems: INITIAL_AD_ITEMS,
      selectedAdSetIds: [],
      setup: { ...INITIAL_AD_SETUP, utmParameters: "?utm_source=meta" },
    });
    expect(issues.map((i) => i.field)).toEqual(["adSets", "utm"]);
  });

  it("formats currency and durations cleanly", () => {
    expect(formatCurrency(1200, "USD")).toBe("$1,200");
    expect(formatCurrency(450, "GBP")).toBe("£450");
    expect(formatDuration(19)).toBe("19s");
    expect(formatDuration(74)).toBe("1m 14s");
  });
});
