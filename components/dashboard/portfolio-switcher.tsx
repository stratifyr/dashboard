"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Briefcase,
  ChevronsUpDown,
  Droplet,
  Gauge,
  Globe,
  Plus,
  TrendingUp,
  TrendingUpDown,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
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
import { User } from "@/lib/types/user";
import { Index } from "@/lib/types";

interface PortfolioSwitcherProps extends React.ComponentProps<typeof Sidebar> {
  activePortfolio: Portfolio | null;
  setActivePortfolioAction: React.Dispatch<Portfolio | null>;
  portfolios: Portfolio[];
  indices: Index[];
  user: User;
}

export function PortfolioSwitcher({
  activePortfolio,
  setActivePortfolioAction,
  portfolios,
  indices,
  user,
}: PortfolioSwitcherProps) {
  const [createPortfolioDialogOpen, setCreatePortfolioDialogOpen] =
    useState<boolean>(false);
  const { isMobile } = useSidebar();
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  const portfolioIdMatch = pathName.match(/\/portfolios\/(\d+)/);
  const portfolioId = portfolioIdMatch ? portfolioIdMatch[1] : null;

  // Reset active portfolio if URL has no portfolio id
  useEffect(() => {
    if (pathName.includes("portfolios") && !portfolioId) {
      setActivePortfolioAction(null);
    }
  }, [pathName, portfolioId, setActivePortfolioAction]);

  // Sync URL with activePortfolio
  useEffect(() => {
    const portfolioId = activePortfolio?.id;
    if (!portfolioId) return;

    const segments = pathName.split("/");

    // Case: /portfolios/:id/:page
    if (segments.length === 4) {
      if (segments[2] !== portfolioId.toString()) {
        segments[2] = portfolioId.toString();

        const next = `${segments.join("/")}${search ? `?${search}` : ""}`;

        router.push(next);
      }
    }

    // Case: /portfolios/:page  → inject id
    if (segments.length === 3 && segments[1] === "portfolios") {
      const target = `/portfolios/${portfolioId}/${segments[2]}`;
      const current = `${pathName}${search ? `?${search}` : ""}`;
      const next = `${target}${search ? `?${search}` : ""}`;

      if (current !== next) {
        router.push(next);
      }
    }
  }, [activePortfolio, pathName, search, router]);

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
                      {portfolios.length == 0
                        ? "Select Portfolio"
                        : activePortfolio
                          ? activePortfolio?.name
                          : "All Portfolios"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground pt-0.5">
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
                      {activePortfolio
                        ? (activePortfolio.strategy?.noOfHoldings ?? 0)
                        : 0}
                    </Badge>
                  ) : (
                    portfolios.length > 0 && (
                      <Badge variant="outline" className="px-1 py-0 text-xs">
                        <Box size={6} />{" "}
                        {portfolios.reduce(
                          (sum, p) => sum + (p.strategy?.noOfHoldings ?? 0),
                          0,
                        )}
                      </Badge>
                    )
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
                    onClick={() => {
                      setActivePortfolioAction(null);

                      if (pathName.endsWith("holdings")) {
                        router.push("/portfolios/holdings");
                      } else if (pathName.endsWith("allocation")) {
                        router.push("/portfolios/allocation");
                      } else {
                        router.push("/portfolios/treemap");
                      }
                    }}
                    className="gap-1 p-1"
                  >
                    <div className="flex size-6 items-center justify-center rounded-md">
                      <Avatar className="p-0 m-0 h-8 w-8 rounded-lg p-1">
                        <Briefcase />
                      </Avatar>
                    </div>
                    <div className="flex-1 text-left text-sm leading-tight">
                      <div className="truncate font-medium">All Portfolios</div>
                      <div className="truncate text-xs text-muted-foreground pt-0.5">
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
                  className="gap-1 p-1"
                >
                  <Avatar className="p-0 m-0 h-8 w-8 rounded-lg items-center justify-center">
                    <Briefcase />
                  </Avatar>
                  <div className="flex-1 text-left text-sm leading-tight">
                    <div className="truncate font-medium">
                      {p ? p.name : "Select Portfolio"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground pt-0.5">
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
                    ? "animate-pulse border bg-muted gap-2 p-2"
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
            Choose the universe and number of holdings for your portfolio. Don’t
            forget to set your strategy next.
          </span>
          <PortfolioForm
            indices={indices}
            onSuccess={() => setCreatePortfolioDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
