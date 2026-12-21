"use client";

import { useState } from "react";

import {
  Box,
  Briefcase,
  Calendar,
  ChevronsUpDown,
  Globe,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Index } from "@/lib/types";
import { Portfolio } from "@/lib/types/portfolio";
import { User } from "@/lib/types/user";
import { cn } from "@/lib/utils";

import { navItems } from "@/components/(dashboard)/nav-portfolio";
import { PortfolioForm } from "@/components/(dashboard)/portfolios/portfolio-form";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

type PortfolioSwitcherProps = {
  activePortfolio: Portfolio | null;
  portfolios: Portfolio[];
  indices: Index[];
  user: User;
};

export function PortfolioSwitcher({
  activePortfolio,
  portfolios,
  indices,
  user,
}: PortfolioSwitcherProps) {
  const { isMobile } = useSidebar();
  const pathname = usePathname();
  const currentPage =
    pathname.match(/\/portfolios(?:\/\d+)?\/([^/]+)/)?.[1] ?? "treemap";

  const consolidatedPaths = new Set(
    navItems
      .map((item) => item.consolidatedPath)
      .filter((path): path is string => path != null),
  );

  const portfolioHref = (portfolioId: number | null) => {
    if (portfolioId) {
      return `/portfolios/${portfolioId}/${currentPage}`;
    }

    const target = `/portfolios/${currentPage}`;
    return consolidatedPaths.has(target)
      ? target
      : (navItems[0].consolidatedPath ?? target);
  };

  const [createPortfolioDialogOpen, setCreatePortfolioDialogOpen] =
    useState(false);

  return (
    <div>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-20 flex flex-col items-start"
              >
                <div className="flex items-center w-full gap-2">
                  <Avatar className="h-8 w-8 rounded-lg p-1">
                    <Briefcase />
                  </Avatar>
                  <div className="flex-1 text-left text-sm leading-tight">
                    <div className="truncate font-medium">
                      {portfolios.length === 0
                        ? "Select Portfolio"
                        : activePortfolio
                          ? activePortfolio?.name
                          : "All Portfolios"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground pt-0.5">
                      {portfolios.length === 0
                        ? "Select Universe"
                        : activePortfolio
                          ? activePortfolio?.universe.name
                              .toLowerCase()
                              .replace(/\b\w/g, (char) => char.toUpperCase())
                          : "Consolidated Holdings"}
                    </div>
                  </div>
                  <ChevronsUpDown size={16} className="justify-self-end" />
                </div>
                <div className="flex flex-row gap-2 w-full">
                  {activePortfolio && (
                    <Badge variant="outline" className="px-1.5 py-0 text-xs">
                      <Globe size={6} />
                      {activePortfolio ? activePortfolio.universe.size : 0}
                    </Badge>
                  )}
                  {activePortfolio ? (
                    <Badge variant="outline" className="px-1.5 py-0 text-xs">
                      <Box size={6} />{" "}
                      {activePortfolio
                        ? (activePortfolio.strategy?.noOfHoldings ?? 0)
                        : 0}
                    </Badge>
                  ) : (
                    portfolios.length > 0 && (
                      <Badge variant="outline" className="px-1.5 py-0 text-xs">
                        <Box size={6} />{" "}
                        {portfolios.reduce(
                          (sum, p) => sum + (p.strategy?.noOfHoldings ?? 0),
                          0,
                        )}
                      </Badge>
                    )
                  )}
                  {activePortfolio && (
                    <Badge variant="outline" className="px-1.5 py-0 text-xs">
                      <Calendar size={6} />
                      T+
                      {activePortfolio
                        ? activePortfolio.strategy.rebalanceInterval
                        : 0}
                    </Badge>
                  )}
                </div>
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
              align="start"
              side={isMobile ? "bottom" : "right"}
              sideOffset={4}
            >
              {portfolios.length >= 2 && (
                <>
                  <DropdownMenuItem asChild className="gap-1 p-1">
                    <Link href={portfolioHref(null)}>
                      <div className="flex size-6 items-center justify-center rounded-md">
                        <Avatar className="p-0 m-0 h-8 w-8 rounded-lg p-1">
                          <Briefcase />
                        </Avatar>
                      </div>
                      <div className="flex-1 text-left text-sm leading-tight">
                        <div className="truncate font-medium">
                          All Portfolios
                        </div>
                        <div className="truncate text-xs text-muted-foreground pt-0.5">
                          Consolidated Holdings
                        </div>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuLabel className="text-muted-foreground text-xs">
                Portfolios
              </DropdownMenuLabel>
              {portfolios.map((p) => (
                <DropdownMenuItem asChild key={p.id} className="gap-1 p-1">
                  <Link href={portfolioHref(p.id)}>
                    <Avatar className="p-0 m-0 h-8 w-8 rounded-lg items-center justify-center">
                      <Briefcase />
                    </Avatar>
                    <div className="flex-1 text-left text-sm leading-tight">
                      <div className="truncate font-medium">
                        {p ? p.name : "Select Portfolio"}
                      </div>
                      <div className="truncate text-xs text-muted-foreground pt-0.5">
                        {p
                          ? p.universe.name
                              .toLowerCase()
                              .replace(/\b\w/g, (char) => char.toUpperCase())
                          : "Select Universe"}
                      </div>
                    </div>
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setCreatePortfolioDialogOpen(true)}
                className={cn(
                  portfolios.length === 0
                    ? "animate-pulse border bg-muted gap-2 p-2"
                    : "gap-2 p-2",
                )}
                disabled={user.id === 1}
              >
                <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                  <Plus className="size-4" />
                </div>
                <div className="text-muted-foreground font-medium">
                  Add portfolio
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      <Dialog
        open={createPortfolioDialogOpen}
        onOpenChange={setCreatePortfolioDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Create Portfolio</DialogTitle>
          </DialogHeader>
          <span className="text-muted-foreground">
            Choose the universe and number of holdings for your portfolio. Don’t
            forget to set your strategy next.
          </span>
          <PortfolioForm
            indices={indices}
            onSuccess={() => setCreatePortfolioDialogOpen(false)}
            showGuide={user.role !== "PLAY"}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
