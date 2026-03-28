"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  Box,
  Brain,
  Globe,
  type LucideIcon,
  PanelsLeftBottom,
  PieChartIcon,
} from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Portfolio } from "@/lib/types/portfolio";

const navItems: {
  name: string;
  icon: LucideIcon;
  consolidatedPath?: string;
  path: string;
}[] = [
  {
    name: "Overview",
    icon: PanelsLeftBottom,
    consolidatedPath: "/portfolios/treemap",
    path: "/portfolios/[id]/treemap",
  },
  {
    name: "Allocation",
    icon: PieChartIcon,
    consolidatedPath: "/portfolios/allocation",
    path: "/portfolios/[id]/allocation",
  },
  {
    name: "Holdings",
    icon: Box,
    consolidatedPath: "/portfolios/holdings",
    path: "/portfolios/[id]/holdings",
  },
  {
    name: "Universe",
    icon: Globe,
    path: "/portfolios/[id]/universe",
  },
  {
    name: "Strategy",
    icon: Brain,
    path: "/portfolios/[id]/strategy",
  },
  // {
  //   name: "Back Tests",
  //   icon: HistoryIcon,
  //   path: "/portfolios/[id]/back-tests"
  // }
];

type NavPortfolioProps = {
  portfolios: Portfolio[];
  activePortfolio: Portfolio | null;
};

export function NavPortfolio({
  portfolios,
  activePortfolio,
}: NavPortfolioProps) {
  const router = useRouter();
  const pathName = usePathname();
  const portfolioId = activePortfolio?.id.toString();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Portfolio</SidebarGroupLabel>
      <SidebarMenu>
        {navItems.map((item) => {
          const target = portfolioId
            ? item.path.replace("[id]", portfolioId)
            : item.consolidatedPath || null;
          const isActive = pathName === target;
          const showTreemap =
            portfolios.reduce(
              (sum, portfolio) =>
                sum + parseFloat(portfolio.holdingsInvestedAmount || "0"),
              0,
            ) > 0;
          const showHoldings = portfolios.length > 0;

          return (
            <SidebarMenuItem
              key={item.name}
              onClick={() => {
                router.push(target ? target : "/explore/securities");
              }}
            >
              <SidebarMenuButton
                disabled={
                  !target ||
                  (item.name == "Overview" && !showTreemap) ||
                  (item.name == "Holdings" && !showHoldings)
                }
                isActive={isActive}
                tooltip={`Portfolio ${item.name}`}
              >
                {item.icon && <item.icon />}
                <span>{item.name}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
