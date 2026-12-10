"use client";

import * as React from "react";
import { toast } from "sonner";
import { useSidebarShell } from "@/components/sidebar/sidebar-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  INITIAL_AD_ITEMS,
  INITIAL_AD_SETUP,
  MOCK_AD_ACCOUNTS,
  MOCK_AD_SETS,
  MOCK_COPY_TEMPLATES,
  MOCK_CURRENT_USER,
  MOCK_DUPLICATES,
  MOCK_MEDIA_LIBRARY,
  MOCK_PROFILES,
  MOCK_RECENT_LAUNCHES,
  MOCK_SAVED_DRAFTS,
  MOCK_SCHEDULING_RULES,
} from "@/lib/mock/data";
import {
  computeLaunchTotals,
  formatAdNameFromTemplate,
  resolveAdSetNames,
  validateLaunchReadiness,
} from "@/lib/mock/launch-helpers";
import type {
  AdFormatType,
  AdSetupConfig,
  BatchAdResult,
  CopyTemplate,
  DuplicateHistoryItem,
  LaunchAdItem,
  LaunchBatch,
  LaunchDraft,
  LaunchViewMode,
  MockAdAccount,
  MockAdSet,
  MockMediaAsset,
  SchedulingRule,
} from "@/lib/mock/types";
import { AdSetsPanel } from "./ad-sets-panel";
import { AdSetupPanel } from "./ad-setup-panel";
import { AdsGalleryPanel } from "./ads-gallery-panel";
import { LaunchHeader } from "./launch-header";
import {
  AccountSettingsModal,
  AdPreviewModal,
  DuplicateAdSetModal,
  DuplicateCampaignModal,
  LoadMediaModal,
  PerAdOverrideModal,
} from "./launch-modals";
import { RecentLaunchesSection } from "./recent-launches-section";
import { TableLaunchView } from "./table-launch-view";

interface UndoSnapshot {
  adItems: LaunchAdItem[];
  selectedAdSetIds: string[];
  setup: AdSetupConfig;
}

const UPLOAD_GRADIENTS = [
  "linear-gradient(145deg, #1E3A8A 0%, #3B82F6 60%, #93C5FD 100%)",
  "linear-gradient(145deg, #064E3B 0%, #10B981 60%, #6EE7B7 100%)",
  "linear-gradient(145deg, #581C87 0%, #9333EA 60%, #D8B4FE 100%)",
  "linear-gradient(145deg, #7C2D12 0%, #F97316 60%, #FDBA74 100%)",
];

export function LaunchWorkspace() {
  const { selectedSidebarAccountId, setSelectedSidebarAccountId } = useSidebarShell();

  const [accounts, setAccounts] = React.useState<MockAdAccount[]>(MOCK_AD_ACCOUNTS);
  const [selectedAccountId, setSelectedAccountId] = React.useState<string>(MOCK_AD_ACCOUNTS[0].id);
  const [adSets, setAdSets] = React.useState<MockAdSet[]>(MOCK_AD_SETS);
  const [selectedAdSetIds, setSelectedAdSetIds] = React.useState<string[]>(["as_101", "as_102"]);
  const [selectedPageId, setSelectedPageId] = React.useState<string>(MOCK_AD_ACCOUNTS[0].defaultPageId);
  const [selectedInstagramId, setSelectedInstagramId] = React.useState<string | undefined>(
    MOCK_AD_ACCOUNTS[0].defaultInstagramId,
  );

  const [viewMode, setViewMode] = React.useState<LaunchViewMode>("gallery");
  const [defaultFormat, setDefaultFormat] = React.useState<AdFormatType>("single");
  const [setup, setSetup] = React.useState<AdSetupConfig>(INITIAL_AD_SETUP);
  const [adItems, setAdItems] = React.useState<LaunchAdItem[]>(INITIAL_AD_ITEMS);
  const [selectedTableRowIds, setSelectedTableRowIds] = React.useState<string[]>([]);
  const [templates, setTemplates] = React.useState<CopyTemplate[]>(MOCK_COPY_TEMPLATES);

  const [batches, setBatches] = React.useState<LaunchBatch[]>(MOCK_RECENT_LAUNCHES);
  const [drafts, setDrafts] = React.useState<LaunchDraft[]>(MOCK_SAVED_DRAFTS);
  const [schedulingRules, setSchedulingRules] = React.useState<SchedulingRule[]>(MOCK_SCHEDULING_RULES);
  const [duplicates, setDuplicates] = React.useState<DuplicateHistoryItem[]>(MOCK_DUPLICATES);
  const [recentTab, setRecentTab] = React.useState<string>("recent");

  const [undoStack, setUndoStack] = React.useState<UndoSnapshot[]>([]);
  const [isLaunching, setIsLaunching] = React.useState(false);

  // Modals
  const [loadMediaOpen, setLoadMediaOpen] = React.useState(false);
  const [accountSettingsOpen, setAccountSettingsOpen] = React.useState(false);
  const [dupAdSetOpen, setDupAdSetOpen] = React.useState(false);
  const [dupAdSetPreselect, setDupAdSetPreselect] = React.useState<string | undefined>(undefined);
  const [dupCampaignOpen, setDupCampaignOpen] = React.useState(false);
  const [previewItem, setPreviewItem] = React.useState<LaunchAdItem | null>(null);
  const [overrideItem, setOverrideItem] = React.useState<LaunchAdItem | null>(null);
  const [saveDraftOpen, setSaveDraftOpen] = React.useState(false);
  const [draftTitleInput, setDraftTitleInput] = React.useState("");
  const [saveTemplateOpen, setSaveTemplateOpen] = React.useState(false);
  const [templateNameInput, setTemplateNameInput] = React.useState("");
  const [scheduleModalOpen, setScheduleModalOpen] = React.useState(false);
  const [scheduleDateInput, setScheduleDateInput] = React.useState("2026-12-12T09:00");

  const selectedAccount = React.useMemo(
    () => accounts.find((a) => a.id === selectedAccountId) ?? accounts[0],
    [accounts, selectedAccountId],
  );

  const accountAdSets = React.useMemo(
    () => adSets.filter((a) => a.accountId === selectedAccount.id),
    [adSets, selectedAccount.id],
  );

  const selectedPage = React.useMemo(
    () => MOCK_PROFILES.find((p) => p.id === selectedPageId),
    [selectedPageId],
  );
  const selectedInstagram = React.useMemo(
    () => MOCK_PROFILES.find((p) => p.id === selectedInstagramId),
    [selectedInstagramId],
  );

  // Sync sidebar account quick-switch into launcher
  React.useEffect(() => {
    setSelectedSidebarAccountId(selectedAccountId);
  }, [selectedAccountId, setSelectedSidebarAccountId]);

  React.useEffect(() => {
    if (selectedSidebarAccountId && selectedSidebarAccountId !== selectedAccountId) {
      handleSelectAccount(selectedSidebarAccountId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSidebarAccountId]);

  // Keyboard shortcuts: Cmd/Ctrl+U for Load Media, Cmd/Ctrl+Z for Undo
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "u") {
        e.preventDefault();
        setLoadMediaOpen(true);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        if (undoStack.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [undoStack]);

  const pushUndo = React.useCallback(() => {
    setUndoStack((prev) => [...prev.slice(-14), { adItems, selectedAdSetIds, setup }]);
  }, [adItems, selectedAdSetIds, setup]);

  const handleUndo = React.useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setAdItems(last.adItems);
      setSelectedAdSetIds(last.selectedAdSetIds);
      setSetup(last.setup);
      toast.info("Undid last launcher change");
      return prev.slice(0, -1);
    });
  }, []);

  const handleSelectAccount = (accountId: string) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;
    setSelectedAccountId(accountId);
    setSelectedPageId(target.defaultPageId);
    setSelectedInstagramId(target.defaultInstagramId);

    const matchingAdSets = adSets.filter((as) => as.accountId === accountId);
    setSelectedAdSetIds(matchingAdSets[0] ? [matchingAdSets[0].id] : []);
    setSetup((prev) => ({
      ...prev,
      websiteUrl: target.defaultWebsiteUrl,
      utmParameters: target.defaultUtmTemplate,
      namingTemplate: target.defaultNamingTemplate,
      launchStatus: target.defaultLaunchAsPaused ? "PAUSED" : "ACTIVE",
      advantagePlusEnhancements: target.advantagePlusEnhancementsDefault,
    }));
    toast.info(`Switched to ${target.name}`);
  };

  const handleToggleAdSet = (id: string) => {
    pushUndo();
    setSelectedAdSetIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddMediaAssets = (assets: MockMediaAsset[]) => {
    pushUndo();
    const firstAdSetName = accountAdSets.find((a) => a.id === selectedAdSetIds[0])?.name ?? "Broad";
    const created: LaunchAdItem[] = assets.map((media, idx) => ({
      id: `ad_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      media,
      format: defaultFormat,
      adName: formatAdNameFromTemplate(setup.namingTemplate, media, firstAdSetName),
    }));
    setAdItems((prev) => [...prev, ...created]);
    toast.success(`Added ${created.length} creative${created.length === 1 ? "" : "s"} to launch`);
  };

  const handleDropLocalFiles = (files: FileList) => {
    const newAssets: MockMediaAsset[] = Array.from(files).map((file, idx) => {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      const baseName = file.name.replace(/\.[^.]+$/, "");
      return {
        id: `upload_${Date.now()}_${idx}`,
        name: baseName,
        fileName: file.name,
        kind: isVideo ? "video" : "image",
        aspectRatio: isVideo ? "9:16" : "4:5",
        durationSec: isVideo ? 24 : undefined,
        dimensions: isVideo ? "1080×1920" : "1080×1350",
        fileSizeMb: Math.max(0.4, Number((file.size / (1024 * 1024)).toFixed(1))),
        folder: "Q4 Winners",
        source: "Upload",
        tags: ["Dropped"],
        createdAt: "Just now",
        thumbnailUrl: isImage ? URL.createObjectURL(file) : "/creatives/ugc-morning-stretch.jpg",
        previewGradient: UPLOAD_GRADIENTS[idx % UPLOAD_GRADIENTS.length],
      };
    });
    handleAddMediaAssets(newAssets);
  };

  const handleUpdateAdItem = (id: string, patch: Partial<LaunchAdItem>) => {
    setAdItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleBulkUpdateAdItems = (ids: string[], patch: Partial<LaunchAdItem>) => {
    pushUndo();
    const idSet = new Set(ids);
    setAdItems((prev) => prev.map((item) => (idSet.has(item.id) ? { ...item, ...patch } : item)));
  };

  const handleDuplicateAdItem = (id: string) => {
    pushUndo();
    const source = adItems.find((i) => i.id === id);
    if (!source) return;
    const copy: LaunchAdItem = {
      ...source,
      id: `ad_${Date.now()}_copy`,
      adName: `${source.adName} (Copy)`,
    };
    setAdItems((prev) => [...prev, copy]);
  };

  const handleRemoveAdItem = (id: string) => {
    pushUndo();
    setAdItems((prev) => prev.filter((i) => i.id !== id));
    setSelectedTableRowIds((prev) => prev.filter((x) => x !== id));
  };

  const handleClearAllAds = () => {
    pushUndo();
    setAdItems([]);
    setSelectedTableRowIds([]);
    toast.info("Cleared all loaded creatives (⌘Z to undo)");
  };

  const handleChangeDefaultFormat = (format: AdFormatType) => {
    setDefaultFormat(format);
    if (adItems.length > 0) {
      pushUndo();
      setAdItems((prev) => prev.map((item) => ({ ...item, format })));
    }
  };

  const handleReapplyNaming = () => {
    if (adItems.length === 0) return;
    pushUndo();
    const firstAdSetName = accountAdSets.find((a) => a.id === selectedAdSetIds[0])?.name ?? "Broad";
    setAdItems((prev) =>
      prev.map((item) => ({
        ...item,
        adName: formatAdNameFromTemplate(setup.namingTemplate, item.media, firstAdSetName),
      })),
    );
    toast.success("Re-applied naming convention to all loaded ads");
  };

  const handleCreateDuplicateAdSet = (params: {
    sourceId: string;
    name: string;
    dailyBudget: number;
    status: "ACTIVE" | "PAUSED";
    copies: number;
  }) => {
    const source = adSets.find((a) => a.id === params.sourceId);
    if (!source) return;
    const created: MockAdSet[] = Array.from({ length: params.copies }).map((_, i) => ({
      ...source,
      id: `as_dup_${Date.now()}_${i}`,
      name: params.copies > 1 ? `${params.name} #${i + 1}` : params.name,
      dailyBudget: params.dailyBudget,
      status: params.status,
      spend7d: 0,
      activeAdsCount: 0,
      lastLaunchedAt: "Just created",
    }));
    setAdSets((prev) => [...created, ...prev]);
    setSelectedAdSetIds((prev) => [...created.map((c) => c.id), ...prev]);
    setDuplicates((prev) => [
      {
        id: `dup_${Date.now()}`,
        sourceName: source.name,
        targetName: params.name,
        kind: "Ad Set",
        accountName: selectedAccount.name,
        copies: params.copies,
        createdAt: "Just now",
        createdBy: MOCK_CURRENT_USER.name,
        status: "Completed",
      },
      ...prev,
    ]);
    toast.success(`Duplicated ${params.copies} ad set(s) and selected for launch`);
  };

  const handleCreateCampaignDuplicate = (params: { sourceCampaignName: string; newCampaignName: string }) => {
    const sample = accountAdSets.find((a) => a.campaignName === params.sourceCampaignName) ?? accountAdSets[0];
    if (!sample) return;
    const newAdSet: MockAdSet = {
      ...sample,
      id: `as_cmp_${Date.now()}`,
      campaignId: `cmp_${Date.now()}`,
      campaignName: params.newCampaignName,
      name: `${sample.name} (New Campaign)`,
      status: "PAUSED",
      spend7d: 0,
      activeAdsCount: 0,
      lastLaunchedAt: "Just created",
    };
    setAdSets((prev) => [newAdSet, ...prev]);
    setSelectedAdSetIds((prev) => [newAdSet.id, ...prev]);
    setDuplicates((prev) => [
      {
        id: `dup_${Date.now()}`,
        sourceName: params.sourceCampaignName,
        targetName: params.newCampaignName,
        kind: "Campaign",
        accountName: selectedAccount.name,
        copies: 1,
        createdAt: "Just now",
        createdBy: MOCK_CURRENT_USER.name,
        status: "Completed",
      },
      ...prev,
    ]);
    toast.success(`Duplicated campaign "${params.newCampaignName}"`);
  };

  // Totals & validation
  const totals = React.useMemo(
    () =>
      computeLaunchTotals({
        viewMode,
        adItems,
        selectedAdSetIds,
        selectedTableRowIds,
      }),
    [viewMode, adItems, selectedAdSetIds, selectedTableRowIds],
  );

  const validationIssues = React.useMemo(
    () =>
      validateLaunchReadiness({
        viewMode,
        adItems,
        selectedAdSetIds,
        setup,
        selectedTableRowIds,
      }),
    [viewMode, adItems, selectedAdSetIds, setup, selectedTableRowIds],
  );

  // Simulated multi-stage launch execution
  const handleLaunch = () => {
    if (validationIssues.length > 0) {
      toast.error(validationIssues[0].message);
      return;
    }

    const activeItems =
      viewMode === "table" && selectedTableRowIds.length > 0
        ? adItems.filter((i) => selectedTableRowIds.includes(i.id))
        : adItems;

    const nextBatchNumber = (batches[0]?.batchNumber ?? 4918) + 1;
    const batchId = `batch_${nextBatchNumber}_${Date.now()}`;

    const generatedAds: BatchAdResult[] = [];
    const touchedAdSetIds = new Set<string>();

    for (const item of activeItems) {
      const targetIds =
        viewMode === "table" && item.adSetIdsOverride && item.adSetIdsOverride.length > 0
          ? item.adSetIdsOverride
          : selectedAdSetIds;

      for (const asId of targetIds) {
        touchedAdSetIds.add(asId);
        const adSetObj = adSets.find((a) => a.id === asId);
        generatedAds.push({
          id: `ba_${Date.now()}_${generatedAds.length}`,
          adName: item.adName,
          adSetName: adSetObj?.name ?? "Selected Ad Set",
          campaignName: adSetObj?.campaignName ?? "Campaign",
          format: item.format,
          media: item.media,
          status: "uploading",
          previewLink: `https://adsmanager.example/ad/${nextBatchNumber}${generatedAds.length}`,
        });
      }
    }

    const touchedIdsArr = Array.from(touchedAdSetIds);
    const adSetNames = resolveAdSetNames(adSets, touchedIdsArr);
    const campaignNames = Array.from(
      new Set(
        touchedIdsArr
          .map((id) => adSets.find((a) => a.id === id)?.campaignName)
          .filter((name): name is string => Boolean(name)),
      ),
    );

    const newBatch: LaunchBatch = {
      id: batchId,
      batchNumber: nextBatchNumber,
      accountId: selectedAccount.id,
      accountName: selectedAccount.name,
      platform: selectedAccount.platform,
      pageName: selectedPage?.name ?? "Northstar Goods",
      instagramHandle: selectedInstagram?.handle,
      adSetNames: adSetNames.length > 0 ? adSetNames : ["Selected Ad Set"],
      campaignNames: campaignNames.length > 0 ? campaignNames : ["US | Creative Testing"],
      adsCount: generatedAds.length,
      succeededCount: 0,
      failedCount: 0,
      adSetsCount: touchedIdsArr.length,
      createdAt: "Just now",
      createdAtIso: new Date().toISOString(),
      launchedBy: MOCK_CURRENT_USER.name,
      durationSec: 1,
      status: "launching",
      progressPercent: 18,
      stageLabel: "Uploading creatives...",
      creatives: activeItems.map((i) => i.media),
      ads: generatedAds,
      snapshot: {
        selectedAdSetIds: touchedIdsArr,
        setup,
      },
    };

    setIsLaunching(true);
    setRecentTab("recent");
    setBatches((prev) => [newBatch, ...prev]);
    toast.info(`Launching ${generatedAds.length} ad(s)...`);

    setTimeout(() => {
      document.getElementById("recent-launches")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 100);

    // Stage 2
    setTimeout(() => {
      setBatches((prev) =>
        prev.map((b) =>
          b.id === batchId
            ? {
                ...b,
                durationSec: 4,
                progressPercent: 56,
                stageLabel: `Creating ${b.adsCount} ads in ${selectedAccount.platform === "meta" ? "Meta" : "TikTok"}...`,
                ads: b.ads.map((a) => ({ ...a, status: "creating" })),
              }
            : b,
        ),
      );
    }, 950);

    // Stage 3
    setTimeout(() => {
      setBatches((prev) =>
        prev.map((b) =>
          b.id === batchId
            ? {
                ...b,
                durationSec: 7,
                progressPercent: 86,
                stageLabel: "Verifying UTM & pixel tracking...",
              }
            : b,
        ),
      );
    }, 1900);

    // Complete
    setTimeout(() => {
      setBatches((prev) =>
        prev.map((b) =>
          b.id === batchId
            ? {
                ...b,
                durationSec: 11,
                progressPercent: 100,
                status: "completed",
                succeededCount: b.adsCount,
                failedCount: 0,
                stageLabel: undefined,
                ads: b.ads.map((a) => ({ ...a, status: "launched" })),
              }
            : b,
        ),
      );
      setIsLaunching(false);
      toast.success(`Batch #${nextBatchNumber} completed · ${generatedAds.length} ads launched`);
    }, 2800);
  };

  const handleRetryFailedBatch = (batch: LaunchBatch) => {
    const failedCount = batch.ads.filter((a) => a.status === "failed").length || batch.failedCount;
    toast.info(`Retrying ${failedCount} failed ad(s) in Batch #${batch.batchNumber}...`);
    setBatches((prev) =>
      prev.map((b) =>
        b.id === batch.id
          ? { ...b, status: "launching", progressPercent: 45, stageLabel: "Retrying failed ads..." }
          : b,
      ),
    );
    setTimeout(() => {
      setBatches((prev) =>
        prev.map((b) =>
          b.id === batch.id
            ? {
                ...b,
                status: "completed",
                succeededCount: b.adsCount,
                failedCount: 0,
                errorSummary: undefined,
                progressPercent: 100,
                stageLabel: undefined,
                ads: b.ads.map((a) => ({ ...a, status: "launched", errorMessage: undefined })),
              }
            : b,
        ),
      );
      toast.success(`Batch #${batch.batchNumber} retry succeeded`);
    }, 1200);
  };

  const handleLoadBatchIntoLauncher = (batch: LaunchBatch) => {
    pushUndo();
    if (batch.accountId !== selectedAccountId) {
      setSelectedAccountId(batch.accountId);
    }
    if (batch.snapshot?.selectedAdSetIds?.length) {
      setSelectedAdSetIds(batch.snapshot.selectedAdSetIds);
    }
    if (batch.snapshot?.setup) {
      setSetup((prev) => ({ ...prev, ...batch.snapshot?.setup }));
    }
    const restoredItems: LaunchAdItem[] = batch.creatives.map((media, idx) => ({
      id: `reloaded_${Date.now()}_${idx}`,
      media,
      format: "single",
      adName: formatAdNameFromTemplate(setup.namingTemplate, media),
    }));
    setAdItems(restoredItems);
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.success(`Loaded Batch #${batch.batchNumber} creatives & settings into launcher`);
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const title = draftTitleInput.trim() || `${selectedAccount.name.replace("Northstar Goods — ", "")} Draft (${adItems.length} ads)`;
    const nextDraft: LaunchDraft = {
      id: `draft_${Date.now()}`,
      title,
      accountId: selectedAccount.id,
      accountName: selectedAccount.name,
      platform: selectedAccount.platform,
      adsCount: adItems.length,
      adSetsCount: selectedAdSetIds.length,
      updatedAt: "Just now",
      createdBy: MOCK_CURRENT_USER.name,
      viewMode,
      selectedAdSetIds: [...selectedAdSetIds],
      setup: { ...setup },
      adItems: [...adItems],
    };
    setDrafts((prev) => [nextDraft, ...prev]);
    setDraftTitleInput("");
    setSaveDraftOpen(false);
    setRecentTab("drafts");
    toast.success(`Saved draft "${title}"`);
  };

  const handleLoadDraft = (draft: LaunchDraft) => {
    pushUndo();
    setSelectedAccountId(draft.accountId);
    setSelectedAdSetIds(draft.selectedAdSetIds);
    setSetup(draft.setup);
    setAdItems(draft.adItems);
    setViewMode(draft.viewMode);
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.success(`Loaded draft "${draft.title}"`);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    const name = templateNameInput.trim();
    if (!name) return;
    const nextTpl: CopyTemplate = {
      id: `tpl_${Date.now()}`,
      name,
      category: "Prospecting",
      primaryTexts: [...setup.primaryTexts],
      headlines: [...setup.headlines],
      descriptions: [...setup.descriptions],
      cta: setup.cta,
      websiteUrl: setup.websiteUrl,
      displayLink: setup.displayLink,
      utmParameters: setup.utmParameters,
      updatedAt: "Just now",
    };
    setTemplates((prev) => [nextTpl, ...prev]);
    setSetup((prev) => ({ ...prev, selectedTemplateId: nextTpl.id }));
    setTemplateNameInput("");
    setSaveTemplateOpen(false);
    toast.success(`Saved copy template "${name}"`);
  };

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <LaunchHeader
        accounts={accounts}
        selectedAccount={selectedAccount}
        onSelectAccount={handleSelectAccount}
        profiles={MOCK_PROFILES}
        selectedPageId={selectedPageId}
        selectedInstagramId={selectedInstagramId}
        onSelectPage={setSelectedPageId}
        onSelectInstagram={setSelectedInstagramId}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onOpenLoadMedia={() => setLoadMediaOpen(true)}
        onOpenAccountSettings={() => setAccountSettingsOpen(true)}
        canUndo={undoStack.length > 0}
        onUndo={handleUndo}
      />

      {/* Main composer area */}
      <div className="pt-3">
        {viewMode === "gallery" ? (
          <div className="grid grid-cols-1 items-start gap-3 px-3 md:px-4 lg:grid-cols-2 lg:items-stretch">
            {/* Left column: Ad Sets + Ad Setup */}
            <div className="flex min-w-0 flex-col gap-3">
              <AdSetsPanel
                account={selectedAccount}
                adSets={accountAdSets}
                selectedAdSetIds={selectedAdSetIds}
                oneAdPerAdSet={Boolean(setup.oneAdPerAdSet)}
                onToggleOneAdPerAdSet={() => {
                  const next = !setup.oneAdPerAdSet;
                  setSetup((prev) => ({ ...prev, oneAdPerAdSet: next }));
                  toast.info(next ? "Enabled 1 Ad Per Ad Set mode" : "Disabled 1 Ad Per Ad Set mode");
                }}
                onToggleAdSet={handleToggleAdSet}
                onClearSelected={() => {
                  pushUndo();
                  setSelectedAdSetIds([]);
                }}
                onOpenDuplicateAdSet={(id) => {
                  setDupAdSetPreselect(id);
                  setDupAdSetOpen(true);
                }}
                onOpenDuplicateCampaign={() => setDupCampaignOpen(true)}
              />

              <AdSetupPanel
                account={selectedAccount}
                setup={setup}
                templates={templates}
                sampleMedia={adItems[0]?.media ?? MOCK_MEDIA_LIBRARY[0]}
                onChangeSetup={(patch) => setSetup((prev) => ({ ...prev, ...patch }))}
                onApplyTemplate={(tpl) => {
                  pushUndo();
                  setSetup((prev) => ({
                    ...prev,
                    primaryTexts: [...tpl.primaryTexts],
                    headlines: [...tpl.headlines],
                    descriptions: [...tpl.descriptions],
                    cta: tpl.cta,
                    websiteUrl: tpl.websiteUrl,
                    displayLink: tpl.displayLink,
                    utmParameters: tpl.utmParameters,
                    selectedTemplateId: tpl.id,
                  }));
                  toast.success(`Applied template "${tpl.name}"`);
                }}
                onOpenSaveTemplate={() => setSaveTemplateOpen(true)}
                onOpenAccountSettings={() => setAccountSettingsOpen(true)}
                onReapplyNaming={handleReapplyNaming}
              />
            </div>

            {/* Right column: Sticky Ads gallery + action bar */}
            <AdsGalleryPanel
              adItems={adItems}
              defaultFormat={defaultFormat}
              onChangeDefaultFormat={handleChangeDefaultFormat}
              onOpenLoadMedia={() => setLoadMediaOpen(true)}
              onDropLocalFiles={handleDropLocalFiles}
              onUpdateAdItem={handleUpdateAdItem}
              onDuplicateAdItem={handleDuplicateAdItem}
              onRemoveAdItem={handleRemoveAdItem}
              onClearAllAds={handleClearAllAds}
              onOpenPerAdOverride={setOverrideItem}
              onOpenPreview={(item) => setPreviewItem(item ?? adItems[0] ?? null)}
              onOpenSaveDraft={() => setSaveDraftOpen(true)}
              onOpenSchedule={() => setScheduleModalOpen(true)}
              onLaunch={handleLaunch}
              totalAdsToCreate={totals.totalAdsToCreate}
              selectedAdSetCount={totals.adSetCount}
              validationIssues={validationIssues}
              isLaunching={isLaunching}
            />
          </div>
        ) : (
          <TableLaunchView
            adItems={adItems}
            adSets={accountAdSets}
            selectedAdSetIds={selectedAdSetIds}
            setup={setup}
            selectedRowIds={selectedTableRowIds}
            onChangeSelectedRowIds={setSelectedTableRowIds}
            onUpdateAdItem={handleUpdateAdItem}
            onBulkUpdateAdItems={handleBulkUpdateAdItems}
            onDuplicateAdItem={handleDuplicateAdItem}
            onRemoveAdItem={handleRemoveAdItem}
            onOpenLoadMedia={() => setLoadMediaOpen(true)}
            onOpenPreview={setPreviewItem}
            onOpenSaveDraft={() => setSaveDraftOpen(true)}
            onLaunch={handleLaunch}
            totalAdsToCreate={totals.totalAdsToCreate}
            validationIssues={validationIssues}
            isLaunching={isLaunching}
          />
        )}
      </div>

      {/* Recent Ad Launches, Drafts, Scheduling, Duplicates */}
      <RecentLaunchesSection
        batches={batches}
        drafts={drafts}
        schedulingRules={schedulingRules}
        duplicates={duplicates}
        accounts={accounts}
        activeTab={recentTab}
        onChangeActiveTab={setRecentTab}
        onLoadDraft={handleLoadDraft}
        onDeleteDraft={(id) => {
          setDrafts((prev) => prev.filter((d) => d.id !== id));
          toast.info("Deleted draft");
        }}
        onRetryFailedBatch={handleRetryFailedBatch}
        onLoadBatchIntoLauncher={handleLoadBatchIntoLauncher}
        onToggleSchedulingRule={(id) => {
          setSchedulingRules((prev) =>
            prev.map((r) =>
              r.id === id
                ? { ...r, status: r.status === "Active" ? "Paused" : "Active", nextRun: r.status === "Active" ? "Paused" : "Mon, Dec 14 · 06:00" }
                : r,
            ),
          );
        }}
      />

      {/* Modals */}
      <LoadMediaModal
        open={loadMediaOpen}
        onOpenChange={setLoadMediaOpen}
        library={MOCK_MEDIA_LIBRARY}
        onAddAssets={handleAddMediaAssets}
      />

      <AdPreviewModal
        open={Boolean(previewItem)}
        onOpenChange={(open) => !open && setPreviewItem(null)}
        item={previewItem}
        setup={setup}
        page={selectedPage}
      />

      <DuplicateAdSetModal
        open={dupAdSetOpen}
        onOpenChange={setDupAdSetOpen}
        adSets={accountAdSets}
        preselectedId={dupAdSetPreselect}
        currency={selectedAccount.currency}
        onCreateDuplicate={handleCreateDuplicateAdSet}
      />

      <DuplicateCampaignModal
        open={dupCampaignOpen}
        onOpenChange={setDupCampaignOpen}
        adSets={accountAdSets}
        onCreateCampaignDuplicate={handleCreateCampaignDuplicate}
      />

      <AccountSettingsModal
        open={accountSettingsOpen}
        onOpenChange={setAccountSettingsOpen}
        account={selectedAccount}
        onUpdateAccount={(patch) => {
          setAccounts((prev) => prev.map((a) => (a.id === selectedAccount.id ? { ...a, ...patch } : a)));
          toast.success("Saved account launch defaults");
        }}
      />

      <PerAdOverrideModal
        item={overrideItem}
        setup={setup}
        onClose={() => setOverrideItem(null)}
        onSave={(id, patch) => {
          handleUpdateAdItem(id, patch);
          toast.success("Updated ad-level copy override");
        }}
      />

      {/* Save Draft Modal */}
      <Dialog open={saveDraftOpen} onOpenChange={setSaveDraftOpen}>
        <DialogContent className="max-w-sm">
          <form onSubmit={handleSaveDraft} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Save Launch Draft</DialogTitle>
              <DialogDescription>
                Saves your current ad sets, copy setup, and {adItems.length} creative(s) to the Drafts tab.
              </DialogDescription>
            </DialogHeader>
            <Input
              value={draftTitleInput}
              onChange={(e) => setDraftTitleInput(e.target.value)}
              placeholder="e.g. Q4 UGC Batch 16 — Broad"
              autoFocus
            />
            <DialogFooter>
              <Button type="button" variant="outline" size="md" onClick={() => setSaveDraftOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="md">
                Save Draft
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Save Copy Template Modal */}
      <Dialog open={saveTemplateOpen} onOpenChange={setSaveTemplateOpen}>
        <DialogContent className="max-w-sm">
          <form onSubmit={handleSaveTemplate} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Save Copy Template</DialogTitle>
              <DialogDescription>
                Reuse this primary text, headline, CTA, URL, and UTM setup in future launches.
              </DialogDescription>
            </DialogHeader>
            <Input
              value={templateNameInput}
              onChange={(e) => setTemplateNameInput(e.target.value)}
              placeholder="e.g. Q4 Cooling Angle — Broad"
              required
              autoFocus
            />
            <DialogFooter>
              <Button type="button" variant="outline" size="md" onClick={() => setSaveTemplateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="md">
                Save Template
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Schedule Launch Modal */}
      <Dialog open={scheduleModalOpen} onOpenChange={setScheduleModalOpen}>
        <DialogContent className="max-w-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formatted = scheduleDateInput.replace("T", " · ");
              setSchedulingRules((prev) => [
                {
                  id: `sched_${Date.now()}`,
                  name: `Scheduled batch (${totals.totalAdsToCreate || adItems.length} ads)`,
                  accountName: selectedAccount.name,
                  cadence: `One-time · ${selectedAccount.timezone}`,
                  nextRun: formatted,
                  status: "Active",
                  targetAdSets: Math.max(1, selectedAdSetIds.length),
                },
                ...prev,
              ]);
              setScheduleModalOpen(false);
              setRecentTab("scheduling");
              toast.success(`Scheduled launch for ${formatted}`);
            }}
            className="space-y-4"
          >
            <DialogHeader>
              <DialogTitle>Schedule Launch</DialogTitle>
              <DialogDescription>
                Queue {totals.totalAdsToCreate || adItems.length} ad(s) to publish automatically at a chosen time.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Launch date &amp; time ({selectedAccount.timezone})</label>
              <Input
                type="datetime-local"
                value={scheduleDateInput}
                onChange={(e) => setScheduleDateInput(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" size="md" onClick={() => setScheduleModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="md">
                Schedule Launch
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
