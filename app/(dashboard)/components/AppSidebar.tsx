"use client"

import * as React from "react"
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
} from "lucide-react"

import { NavPortfolio } from "./NavPortfolio"
import { NavUser } from "../components/NavUser"
import { PortfolioSwitcher } from "../components/PortfolioSwitcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import {Portfolio} from "@/lib/api/porfolio/portfolio";
import {User} from "@/lib/api/me/me";
import {NavExplore} from "@/app/(dashboard)/components/NavExplore";
import {Universe} from "@/lib/api/universe/universe";
import {Strategy} from "@/lib/api/strategy/strategy";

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
