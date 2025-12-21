import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Gamepad2 } from "lucide-react";

import { getUser } from "@/lib/api/me";
import { getPortfolios } from "@/lib/api/portfolio";
import { getUniverses } from "@/lib/api/universe";
import { getStrategies } from "@/lib/api/strategy";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Separator } from "@/components/ui/separator";
import PathLabel from "@/components/dashboard/path-label";
import PlayzoneCountDown from "@/components/dashboard/play-countdown";
import { ModeToggle } from "@/components/dashboard/mode-toggle";
import { BrokerBadge } from "@/components/dashboard/broker-badge";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getUser();
  const portfolios = await getPortfolios();
  const universes = await getUniverses();
  const strategies = await getStrategies();

  if (!user) {
    notFound();
  }

  return (
    <SidebarProvider>
      <AppSidebar
        user={user}
        portfolios={portfolios ? portfolios : []}
        universes={universes ? universes : []}
        strategies={strategies ? strategies : []}
      />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex w-full items-center justify-between gap-2 pl-4 pr-1 md:pl-1">
            <div className="flex flex-row items-center">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-1 data-[orientation=vertical]:h-4"
              />
              <PathLabel />
            </div>
            <div className="flex flex-row gap-2 items-center">
              <div className="flex gap-2">
                {user.userBrokers &&
                  user.userBrokers.map((b) => (
                    <BrokerBadge key={b.id} userBroker={b} />
                  ))}
              </div>
              {user?.role == "PLAY" && (
                <div className="flex flex-row items-center gap-2 text-muted-foreground">
                  <Gamepad2 />
                  <PlayzoneCountDown createdAt={user.createdAt} />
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
