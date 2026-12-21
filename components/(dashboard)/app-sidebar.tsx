"use client";

import { usePathname } from "next/navigation";

import { Index } from "@/lib/types";
import { Portfolio } from "@/lib/types/portfolio";
import { User } from "@/lib/types/user";

import { NavExplore } from "@/components/(dashboard)/nav-explore";
import { NavPortfolio } from "@/components/(dashboard)/nav-portfolio";
import { NavUser } from "@/components/(dashboard)/nav-user";
import { PortfolioSwitcher } from "@/components/(dashboard)/portfolio-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

type AppSidebarProps = {
  user: User;
  portfolios: Portfolio[];
  indices: Index[];
};

export function AppSidebar({
  user,
  portfolios,
  indices,
  ...props
}: AppSidebarProps) {
  const pathname = usePathname();
  const portfolioIdMatch = pathname.match(/\/portfolios\/(\d+)/);
  const portfolioId = portfolioIdMatch ? Number(portfolioIdMatch[1]) : null;

  const activePortfolio =
    portfolioId !== null
      ? (portfolios.find((p) => p.id === portfolioId) ?? null)
      : null;

  return (
    <Sidebar collapsible="icon" {...props} variant="floating">
      <SidebarHeader>
        <PortfolioSwitcher
          activePortfolio={activePortfolio}
          portfolios={portfolios}
          indices={indices}
          user={user}
        />
      </SidebarHeader>
      <SidebarContent>
        <NavPortfolio
          portfolios={portfolios}
          activePortfolio={activePortfolio}
        />
        <NavExplore user={user} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
