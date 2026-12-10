import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { SidebarShellProvider } from "@/components/sidebar/sidebar-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ad Launcher · Northstar Goods",
  description: "Bulk ad launcher workspace running on local sample data.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-canvas text-foreground antialiased">
        <SidebarShellProvider>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </SidebarShellProvider>
      </body>
    </html>
  );
}
