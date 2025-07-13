"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Box,
  ChevronsUpDown,
  Droplet,
  Gauge,
  Globe,
  Plus,
  RotateCw,
  TrendingUp,
  TrendingUpDown,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogHeader,
  DialogContent,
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
  Sidebar,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { PortfolioForm } from "@/components/dashboard/portfolio-form";
import { Portfolio } from "@/lib/types/portfolio";
import { Universe } from "@/lib/types/universe";
import { Strategy } from "@/lib/types/strategy";
import { User } from "@/lib/types/user";

interface PortfolioSwitcherProps extends React.ComponentProps<typeof Sidebar> {
  activePortfolio: Portfolio | null;
  setActivePortfolioAction: React.Dispatch<Portfolio | null>;
  portfolios: Portfolio[];
  universes: Universe[];
  strategies: Strategy[];
  user: User,
}

export function PortfolioSwitcher({
  activePortfolio,
  setActivePortfolioAction,
  portfolios,
  universes,
  strategies,
  user,
}: PortfolioSwitcherProps) {
  const [createPortfolioDialogOpen, setCreatePortfolioDialogOpen] =
    useState<boolean>(false);
  const { isMobile } = useSidebar();
  const router = useRouter();
  const pathName = usePathname();

  const portfolioIdMatch = pathName.match(/\/portfolios\/(\d+)/);
  const portfolioId = portfolioIdMatch ? portfolioIdMatch[1] : null;

  useEffect(() => {
    if (pathName.includes("portfolios") && !portfolioId) {
      setActivePortfolioAction(null);
    }
  }, [pathName]);

  useEffect(() => {
    const portfolioId = activePortfolio?.id;

    if (portfolioId) {
      const segments = pathName.split("/");
      if (segments.length == 4) {
        segments[2] = activePortfolio.id.toString();
        router.push(segments.join("/"));
      }
      if (segments.length == 3 && segments[1] == "portfolios") {
        router.push(`${portfolioId}/${segments[2]}`);
      }
    }
  }, [activePortfolio]);

  return (
    <div>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className={cn(
                  portfolios.length == 0
                    ? "data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-20 flex flex-col items-start animate-pulse border bg-slate-100"
                    : "data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-20 flex flex-col items-start",
                )}
              >
                <div className="flex items-center w-full gap-2">
                  <Avatar className="h-8 w-8 rounded-lg p-1">
                    <AvatarImage src="/briefcase.png" />
                  </Avatar>
                  <div className="flex-1 text-left text-sm leading-tight">
                    <div className="truncate font-medium">
                      {portfolios.length == 0
                        ? "Select Portfolio"
                        : activePortfolio
                          ? activePortfolio?.name
                          : "All Portfolios"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {portfolios.length == 0
                        ? "Select Universe"
                        : activePortfolio
                          ? activePortfolio?.universe.name
                          : "Consolidated Holdings"}
                    </div>
                  </div>
                  <ChevronsUpDown size={16} className="justify-self-end" />
                </div>
                <div className="flex flex-row gap-2 w-full">
                  {activePortfolio && (
                    <Badge variant="outline" className="px-1 py-0 text-xs">
                      <Globe size={6} />
                      {activePortfolio
                        ? activePortfolio.universe.noOfSecurities
                        : 0}
                    </Badge>
                  )}
                  {activePortfolio ? (
                    <Badge variant="outline" className="px-1 py-0 text-xs">
                      <Box size={6} />{" "}
                      {activePortfolio ? activePortfolio.noOfHoldings : 0}
                    </Badge>
                  ) : (
                    portfolios.length > 0 && (
                      <Badge variant="outline" className="px-1 py-0 text-xs">
                        <Box size={6} />{" "}
                        {portfolios.reduce((sum, p) => sum + p.noOfHoldings, 0)}
                      </Badge>
                    )
                  )}
                  {activePortfolio && (
                    <Badge variant="outline" className="px-1 py-0 text-xs">
                      <RotateCw size={6} />{" "}
                      {activePortfolio ? activePortfolio.rebalanceInterval : 0}
                    </Badge>
                  )}
                  {activePortfolio && (
                    <Badge
                      variant="outline"
                      className="px-1 py-0 text-xs gap-2"
                    >
                      {activePortfolio?.strategy.metrics.find(
                        (m) => m.indicator == "Trend",
                      ) && <TrendingUp size={6} />}
                      {activePortfolio?.strategy.metrics.find(
                        (m) => m.indicator == "Momentum",
                      ) && <Gauge size={6} />}
                      {activePortfolio?.strategy.metrics.find(
                        (m) => m.indicator == "Volume",
                      ) && <Droplet size={6} />}
                      {activePortfolio?.strategy.metrics.find(
                        (m) => m.indicator == "Volatility",
                      ) && <TrendingUpDown size={6} />}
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
                  <DropdownMenuItem
                    onClick={() =>
                      pathName.endsWith("holdings")
                        ? router.push("/portfolios/holdings")
                        : router.push("/portfolios/treemap")
                    }
                    className="gap-3 p-2"
                  >
                    <div className="flex size-6 items-center justify-center rounded-md">
                      <Avatar className="h-8 w-8 rounded-lg p-1 opacity-40">
                        <AvatarImage
                          src="/briefcase.png"
                          alt="All Portfolios"
                        />
                        <AvatarFallback className="rounded-lg">
                          All Portfolios
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="flex-1 text-left text-sm leading-tight">
                      <div className="truncate font-medium">All Portfolios</div>
                      <div className="truncate text-xs text-muted-foreground">
                        Consolidated Holdings
                      </div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuLabel className="text-muted-foreground text-xs">
                Portfolios
              </DropdownMenuLabel>
              {portfolios.map((p) => (
                <DropdownMenuItem
                  key={p.name}
                  onClick={() => setActivePortfolioAction(p)}
                  className="gap-3 p-2"
                >
                  <div className="flex size-6 items-center justify-center rounded-md">
                    <Avatar className="h-8 w-8 rounded-lg p-1 opacity-40">
                      <AvatarImage src="/briefcase.png" alt={p?.name} />
                      <AvatarFallback className="rounded-lg">
                        {p?.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="flex-1 text-left text-sm leading-tight">
                    <div className="truncate font-medium">
                      {p ? p.name : "Select Portfolio"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {p ? p.universe.name : "Select Universe"}
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setCreatePortfolioDialogOpen(true)}
                className={cn(
                  portfolios.length == 0
                    ? "animate-pulse border bg-slate-100 gap-2 p-2"
                    : "gap-2 p-2",
                )}
                disabled={user.id == 1}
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
            Pick the universe and strategy to follow, set how often to
            rebalance, and number of holdings.
          </span>
          <PortfolioForm
            universes={universes}
            strategies={strategies}
            onSuccess={() => setCreatePortfolioDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
