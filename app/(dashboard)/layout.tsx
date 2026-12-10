import type { ReactNode } from "react";
import { IconRail } from "@/components/sidebar/icon-rail";
import { DetailSidebar } from "@/components/sidebar/detail-sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh w-full bg-canvas">
      <IconRail />
      <div className="hidden w-16 shrink-0 md:block" />
      <DetailSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
