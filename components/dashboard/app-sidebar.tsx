"use client"

import * as React from "react"
import { NavPortfolio } from "./nav-portfolio"
import { NavUser } from "@/components/dashboard/nav-user"
import { PortfolioSwitcher } from "@/components/dashboard/portfolio-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import {Portfolio} from "@/lib/types/portfolio";
import {User} from "@/lib/types/user";
import {NavExplore} from "@/components/dashboard/nav-explore";
import {Universe} from "@/lib/types/universe";
import {Strategy} from "@/lib/types/strategy";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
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
