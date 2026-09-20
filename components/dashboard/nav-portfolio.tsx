"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { startOfDay } from "date-fns";
import { formatDate } from "@/lib/utils";
import {
  Box,
  Brain,
  Globe,
  HistoryIcon,
  type LucideIcon,
  PanelsLeftBottom,
  PieChartIcon,
  Radio,
} from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Portfolio } from "@/lib/types/portfolio";
import { BrokerConnectDropdown } from "@/components/dashboard/broker-connect-dropdown";

const navItems: {
  name: string;
  icon: LucideIcon;
  consolidatedPath?: string;
  path?: string;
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
  {
    name: "Backtest",
    icon: HistoryIcon,
    path: "/portfolios/[id]/backtest",
  },
  {
    name: "Connect",
    icon: Radio,
  },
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
  const searchParams = useSearchParams();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Portfolio</SidebarGroupLabel>
      <SidebarMenu>
        {navItems.map((item) => {
          const target = portfolioId
            ? item.path?.replace("[id]", portfolioId)
            : item.consolidatedPath || null;
          const isActive = pathName === target;
          const showTreemap =
            portfolios.reduce((sum, portfolio) => sum + portfolio.invested, 0) >
            0;
          const showHoldings = portfolios.length > 0;

          if (item.name === "Connect") {
            return (
              <BrokerConnectDropdown
                key={item.name}
                disabled={!activePortfolio}
              />
            );
          }

          return (
            <SidebarMenuItem
              key={item.name}
              onClick={() => {
                if (!target) {
                  router.push("/explore/securities");
                  return;
                }

                if (item.name === "Backtest") {
                  const currentStart = searchParams.get("start");
                  const currentEnd = searchParams.get("end");

                  let start = currentStart;
                  let end = currentEnd;

                  if (!start || !end) {
                    const today = startOfDay(new Date());
                    const oneYearAgo = startOfDay(new Date());
                    oneYearAgo.setFullYear(today.getFullYear() - 1);

                    start = formatDate(oneYearAgo);
                    end = formatDate(today);
                  }

                  router.push(`${target}?start=${start}&end=${end}`);
                  return;
                }

                router.push(target);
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
