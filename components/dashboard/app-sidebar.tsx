"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import {NavPortfolio} from "@/components/dashboard/nav-portfolio"
import {NavUser} from "@/components/dashboard/nav-user"
import {PortfolioSwitcher} from "@/components/dashboard/portfolio-switcher"
import {NavExplore} from "@/components/dashboard/nav-explore";
import {Portfolio} from "@/lib/types/portfolio";
import {User} from "@/lib/types/user";
import {Universe} from "@/lib/types/universe";
import {Strategy} from "@/lib/types/strategy";

type AppSidebarProps = {
  user: User;
  portfolios: Portfolio[];
  universes: Universe[];
  strategies: Strategy[];
}

export function AppSidebar({ user, portfolios, universes, strategies, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <PortfolioSwitcher portfolios={portfolios} universes={universes} strategies={strategies} />
      </SidebarHeader>
      <SidebarContent>
        <NavPortfolio />
        <NavExplore />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
