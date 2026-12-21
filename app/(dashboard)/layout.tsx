import { Gamepad2 } from "lucide-react";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import { getIndices } from "@/lib/api";
import { getUser } from "@/lib/api/me";
import { getPortfolios } from "@/lib/api/portfolio";

import { AppSidebar } from "@/components/(dashboard)/app-sidebar";
import IndexLabel from "@/components/(dashboard)/index-label";
import PathLabel from "@/components/(dashboard)/path-label";
import PlayzoneCountDown from "@/components/(dashboard)/play-countdown";
import PlayzoneGuide from "@/components/(dashboard)/playzone-guide";
import PortfolioGuide from "@/components/(dashboard)/portfolios/portfolio-guide";
import { ModeToggle } from "@/components/mode-toggle";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [user, portfolios, indices] = await Promise.all([
    getUser(),
    getPortfolios(),
    getIndices(),
  ]);

  if (!user) {
    notFound();
  }

  return (
    <SidebarProvider>
      {user.role === "PLAY" && (
        <PlayzoneGuide userId={user.id} portfolioId={portfolios?.[0]?.id} />
      )}
      {user.role !== "PLAY" && <PortfolioGuide />}
      <AppSidebar
        user={user}
        portfolios={portfolios ? portfolios : []}
        indices={indices ? indices : []}
      />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex w-full items-center justify-between gap-2 pl-4 pr-1 md:pl-1">
            <div className="flex flex-row items-center min-w-0">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-1 data-[orientation=vertical]:h-4"
              />
              <div className="truncate">
                <PathLabel />
              </div>
            </div>
            <div className="flex flex-row gap-2 items-center">
              {user?.role === "PLAY" ? (
                <div className="flex flex-row items-center gap-2 text-muted-foreground">
                  <Gamepad2 aria-hidden="true" />
                  <PlayzoneCountDown createdAt={user.createdAt} />
                </div>
              ) : (
                <div className="hidden md:block">
                  <IndexLabel indices={indices} />
                </div>
              )}
              <ModeToggle />
            </div>
          </div>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
