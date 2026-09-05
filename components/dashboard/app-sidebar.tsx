"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavPortfolio } from "@/components/dashboard/nav-portfolio";
import { NavUser } from "@/components/dashboard/nav-user";
import { PortfolioSwitcher } from "@/components/dashboard/portfolio-switcher";
import { NavExplore } from "@/components/dashboard/nav-explore";
import { Portfolio } from "@/lib/types/portfolio";
import { User } from "@/lib/types/user";
import { Universe } from "@/lib/types/universe";
import { Strategy } from "@/lib/types/strategy";
import { NavConnect } from "@/components/dashboard/nav-connect";

type AppSidebarProps = {
  user: User;
  portfolios: Portfolio[];
  universes: Universe[];
  strategies: Strategy[];
};

export function AppSidebar({
  user,
  portfolios,
  universes,
  strategies,
  ...props
}: AppSidebarProps) {
  const pathName = usePathname();
  const portfolioIdMatch = pathName.match(/\/portfolios\/(\d+)/);
  const portfolioId = portfolioIdMatch ? portfolioIdMatch[1] : null;

  let initialPortfolio: Portfolio | null =
    portfolios.length > 0 && portfolioIdMatch ? portfolios[0] : null;

  if (portfolioId) {
    const portfolioFromPath: Portfolio | undefined = portfolios.find(
      (p) => p.id.toString() == portfolioId,
    );

    if (portfolioFromPath) {
      initialPortfolio = portfolioFromPath;
    }
  }

  const [activePortfolio, setActivePortfolio] = useState<Portfolio | null>(
    initialPortfolio,
  );

  return (
    <Sidebar collapsible="icon" {...props} variant="floating">
      <SidebarHeader>
        <PortfolioSwitcher
          activePortfolio={activePortfolio}
          setActivePortfolioAction={setActivePortfolio}
          portfolios={portfolios}
          universes={universes}
          strategies={strategies}
          user={user}
        />
      </SidebarHeader>
      <SidebarContent>
        <NavPortfolio
          portfolios={portfolios}
          activePortfolio={activePortfolio}
        />
        <NavExplore user={user} />
        <NavConnect user={user} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
