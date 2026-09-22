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

export const navItems: {
  name: string;
  icon: LucideIcon;
  consolidatedPath?: string;
  path?: string;
  needsHoldings?: boolean;
}[] = [
  {
    name: "Overview",
    icon: PanelsLeftBottom,
    consolidatedPath: "/portfolios/treemap",
    path: "/portfolios/[id]/treemap",
    needsHoldings: true,
  },
  {
    name: "Allocation",
    icon: PieChartIcon,
    consolidatedPath: "/portfolios/allocation",
    path: "/portfolios/[id]/allocation",
    needsHoldings: true,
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
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const portfolioId = activePortfolio?.id;
  const hasHoldings = activePortfolio
    ? (activePortfolio.holdings?.length ?? 0) > 0
    : portfolios.some((portfolio) => (portfolio.holdings?.length ?? 0) > 0);
  const hasInvested = portfolios.some((portfolio) => portfolio.invested > 0);
  const hasPortfolios = portfolios.length > 0;

  const getTarget = (item: (typeof navItems)[number]) => {
    if (portfolioId) {
      return item.path?.replace("[id]", portfolioId.toString()) ?? null;
    }

    return item.consolidatedPath ?? null;
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Portfolio</SidebarGroupLabel>

      <SidebarMenu>
        {navItems.map((item) => {
          if (item.name === "Connect") {
            return (
              <BrokerConnectDropdown
                key={item.name}
                disabled={!activePortfolio}
              />
            );
          }

          const target = getTarget(item);
          const isActive = pathname === target;

          const disabled =
            !target ||
            (item.needsHoldings && !hasHoldings) ||
            (item.name === "Overview" && !hasInvested) ||
            (item.name === "Holdings" && !hasPortfolios);

          return (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton
                disabled={disabled}
                isActive={isActive}
                tooltip={`Portfolio ${item.name}`}
                onClick={() => {
                  if (!target) {
                    router.push("/explore/nifty-indices");
                    return;
                  }

                  if (item.name === "Backtest") {
                    const today = startOfDay(new Date());

                    const start =
                      searchParams.get("start") ??
                      formatDate(
                        new Date(
                          today.getFullYear() - 1,
                          today.getMonth(),
                          today.getDate(),
                        ),
                      );

                    const end = searchParams.get("end") ?? formatDate(today);

                    router.push(`${target}?start=${start}&end=${end}`);
                    return;
                  }

                  router.push(target);
                }}
              >
                <item.icon />
                <span>{item.name}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
