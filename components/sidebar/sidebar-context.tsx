"use client";

import * as React from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SidebarContextValue {
  detailOpen: boolean;
  setDetailOpen: (open: boolean) => void;
  toggleDetail: () => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  selectedSidebarAccountId: string | null;
  setSelectedSidebarAccountId: (id: string | null) => void;
  openOutOfScopeModal: (sectionLabel: string) => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function SidebarShellProvider({ children }: { children: React.ReactNode }) {
  const [detailOpen, setDetailOpen] = React.useState(true);
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const [selectedSidebarAccountId, setSelectedSidebarAccountId] = React.useState<string | null>(null);
  const [outOfScopeSection, setOutOfScopeSection] = React.useState<string | null>(null);

  const toggleDetail = React.useCallback(() => {
    setDetailOpen((prev) => !prev);
  }, []);

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("dark", next === "dark");
      }
      return next;
    });
  }, []);

  const openOutOfScopeModal = React.useCallback((sectionLabel: string) => {
    setOutOfScopeSection(sectionLabel);
  }, []);

  const value = React.useMemo(
    () => ({
      detailOpen,
      setDetailOpen,
      toggleDetail,
      theme,
      toggleTheme,
      selectedSidebarAccountId,
      setSelectedSidebarAccountId,
      openOutOfScopeModal,
    }),
    [detailOpen, toggleDetail, theme, toggleTheme, selectedSidebarAccountId, openOutOfScopeModal],
  );

  return (
    <SidebarContext.Provider value={value}>
      {children}
      <Dialog open={Boolean(outOfScopeSection)} onOpenChange={(open) => !open && setOutOfScopeSection(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
                <Info className="size-3" />
                Demo
              </span>
            </div>
            <DialogTitle>{outOfScopeSection} — Not part of scope</DialogTitle>
            <DialogDescription className="pt-1 text-xs leading-relaxed">
              This demo is focused on the <strong>/launch</strong> page and <strong>Ad Launches</strong> workflow.{" "}
              <strong>{outOfScopeSection}</strong> is out of scope for this exercise.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" size="md" onClick={() => setOutOfScopeSection(null)}>
              Back to Launch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarContext.Provider>
  );
}

export function useSidebarShell() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebarShell must be used inside SidebarShellProvider");
  }
  return ctx;
}
