"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { startOfDay } from "date-fns";
import { formatDate } from "@/lib/utils";
import {
  ArrowLeft,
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
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Portfolio } from "@/lib/types/portfolio";
import { BrokerConnectDropdown } from "@/components/dashboard/broker-connect-dropdown";
import {
  subscribeToPlayzoneSidebarHighlight,
  type PlayzoneSidebarTarget,
} from "@/lib/playzone";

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

const highlightTargetByItemName: Partial<
  Record<string, PlayzoneSidebarTarget>
> = {
  Holdings: "holdings",
  Universe: "universe",
  Strategy: "strategy",
  Backtest: "backtest",
};

type NavPortfolioProps = {
  portfolios: Portfolio[];
  activePortfolio: Portfolio | null;
};

export function NavPortfolio({
  portfolios,
  activePortfolio,
}: NavPortfolioProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [highlightedTarget, setHighlightedTarget] =
    useState<PlayzoneSidebarTarget | null>(null);

  useEffect(() => {
    return subscribeToPlayzoneSidebarHighlight(setHighlightedTarget);
  }, []);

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
          const isHighlighted =
            highlightedTarget !== null &&
            highlightTargetByItemName[item.name] === highlightedTarget;
          const highlightClassName = isHighlighted
            ? "bg-primary/10 text-primary ring-2 ring-primary/50"
            : undefined;
          const highlightArrow = isHighlighted ? (
            <SidebarMenuBadge className="text-primary">
              <ArrowLeft
                className="size-3.5 animate-pulse"
                aria-hidden="true"
              />
            </SidebarMenuBadge>
          ) : null;

          const disabled =
            !target ||
            (item.needsHoldings && !hasHoldings) ||
            (item.name === "Overview" && !hasInvested) ||
            (item.name === "Holdings" && !hasPortfolios);

          if (disabled) {
            return (
              <SidebarMenuItem key={item.name}>
                <SidebarMenuButton
                  disabled
                  isActive={isActive}
                  tooltip={`Portfolio ${item.name}`}
                  className={highlightClassName}
                >
                  <item.icon />
                  <span className="truncate">{item.name}</span>
                </SidebarMenuButton>
                {highlightArrow}
              </SidebarMenuItem>
            );
          }

          let href = target!;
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
            href = `${target}?start=${start}&end=${end}`;
          }

          return (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton
                asChild
                isActive={isActive}
                tooltip={`Portfolio ${item.name}`}
                className={highlightClassName}
              >
                <Link href={href}>
                  <item.icon />
                  <span className="truncate">{item.name}</span>
                </Link>
              </SidebarMenuButton>
              {highlightArrow}
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
