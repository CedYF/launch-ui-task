export type AdPlatform = "meta" | "tiktok";

export type LaunchViewMode = "gallery" | "table";

export type AdFormatType = "single" | "carousel" | "multi_placement" | "flexible";

export type AdLaunchStatus = "PAUSED" | "ACTIVE";

export type BatchStatus = "launching" | "completed" | "partial" | "failed";

export interface MockProfile {
  id: string;
  platform: "facebook" | "instagram" | "threads" | "tiktok";
  name: string;
  handle: string;
  initials: string;
  accentColor: string;
  verified?: boolean;
}

export interface MockAdAccount {
  id: string;
  name: string;
  platform: AdPlatform;
  currency: "USD" | "GBP" | "EUR";
  timezone: string;
  status: "healthy" | "warning";
  statusNote?: string;
  pixelName: string;
  pixelId: string;
  defaultPageId: string;
  defaultInstagramId?: string;
  defaultThreadsId?: string;
  defaultWebsiteUrl: string;
  defaultUtmTemplate: string;
  defaultNamingTemplate: string;
  defaultLaunchAsPaused: boolean;
  advantagePlusEnhancementsDefault: boolean;
  adsCapUsed: number;
  adsCapLimit: number;
}

export interface MockAdSet {
  id: string;
  accountId: string;
  campaignId: string;
  campaignName: string;
  name: string;
  status: "ACTIVE" | "PAUSED";
  objective: "OUTCOME_SALES" | "OUTCOME_LEADS" | "OUTCOME_TRAFFIC" | "APP_PROMOTION";
  dailyBudget: number;
  spend7d: number;
  activeAdsCount: number;
  optimizationGoal: string;
  audienceSummary: string;
  lastLaunchedAt: string;
}

export type MediaKind = "video" | "image";
export type AspectRatio = "9:16" | "4:5" | "1:1" | "16:9";

export interface MockMediaAsset {
  id: string;
  name: string;
  fileName: string;
  kind: MediaKind;
  aspectRatio: AspectRatio;
  durationSec?: number;
  dimensions: string;
  fileSizeMb: number;
  folder: "Q4 Winners" | "UGC Hooks" | "Static Product" | "Retargeting" | "Google Drive Imports";
  source: "Library" | "Google Drive" | "Dropbox" | "Frame.io" | "Upload";
  tags: string[];
  createdAt: string;
  /** Local static asset or object URL for the creative image/poster. */
  thumbnailUrl: string;
  /** Optional fallback gradient for non-image local drops. */
  previewGradient?: string;
}

export interface LaunchAdItem {
  id: string;
  media: MockMediaAsset;
  /** Additional media items when format is carousel or multi_placement. */
  extraMedia?: MockMediaAsset[];
  format: AdFormatType;
  adName: string;
  /** Optional per-ad overrides (used heavily in Table mode or per-card editing). */
  adSetIdsOverride?: string[];
  primaryTextOverride?: string;
  headlineOverride?: string;
  descriptionOverride?: string;
  ctaOverride?: string;
  websiteUrlOverride?: string;
  utmOverride?: string;
  statusOverride?: AdLaunchStatus;
  enhancementsOverride?: boolean;
}

export interface AdSetupConfig {
  primaryTexts: string[];
  headlines: string[];
  descriptions: string[];
  cta: string;
  websiteUrl: string;
  displayLink: string;
  utmParameters: string;
  namingTemplate: string;
  launchStatus: AdLaunchStatus;
  advantagePlusEnhancements: boolean;
  multiAdvertiserAds: boolean;
  aiMediaDisclosure: boolean;
  launchToExistingAdSet: boolean;
  selectedTemplateId: string | null;
  promoCode?: string;
  oneAdPerAdSet?: boolean;
}

export interface CopyTemplate {
  id: string;
  name: string;
  category: "Prospecting" | "UGC" | "Retargeting" | "Seasonal";
  primaryTexts: string[];
  headlines: string[];
  descriptions: string[];
  cta: string;
  websiteUrl: string;
  displayLink: string;
  utmParameters: string;
  updatedAt: string;
}

export interface BatchAdResult {
  id: string;
  adName: string;
  adSetName: string;
  campaignName: string;
  format: AdFormatType;
  media: MockMediaAsset;
  status: "launched" | "failed" | "uploading" | "creating";
  errorMessage?: string;
  previewLink?: string;
}

export interface LaunchBatch {
  id: string;
  batchNumber: number;
  accountId: string;
  accountName: string;
  platform: AdPlatform;
  pageName: string;
  instagramHandle?: string;
  adSetNames: string[];
  campaignNames: string[];
  adsCount: number;
  succeededCount: number;
  failedCount: number;
  adSetsCount: number;
  createdAt: string;
  createdAtIso: string;
  launchedBy: string;
  durationSec: number;
  status: BatchStatus;
  progressPercent?: number;
  stageLabel?: string;
  errorSummary?: string;
  creatives: MockMediaAsset[];
  ads: BatchAdResult[];
  /** Snapshot used for "Load into Launcher". */
  snapshot?: {
    selectedAdSetIds: string[];
    setup: Partial<AdSetupConfig>;
  };
}

export interface LaunchDraft {
  id: string;
  title: string;
  accountId: string;
  accountName: string;
  platform: AdPlatform;
  adsCount: number;
  adSetsCount: number;
  updatedAt: string;
  createdBy: string;
  viewMode: LaunchViewMode;
  selectedAdSetIds: string[];
  setup: AdSetupConfig;
  adItems: LaunchAdItem[];
}

export interface SchedulingRule {
  id: string;
  name: string;
  accountName: string;
  cadence: string;
  nextRun: string;
  status: "Active" | "Paused";
  targetAdSets: number;
}

export interface DuplicateHistoryItem {
  id: string;
  sourceName: string;
  targetName: string;
  kind: "Ad Set" | "Campaign";
  accountName: string;
  copies: number;
  createdAt: string;
  createdBy: string;
  status: "Completed" | "Failed";
}
