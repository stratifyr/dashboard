"use client";

import { useState } from "react";
import {
  Box,
  Droplet,
  Gauge,
  SquarePen,
  TrendingUp,
  TrendingUpDown,
} from "lucide-react";
import { DialogHeader } from "next/dist/client/components/react-dev-overlay/ui/components/dialog";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { UniverseEditForm } from "@/components/dashboard/universe-edit-form";
import { Portfolio } from "@/lib/types/portfolio";
import { PortfolioUniverse } from "@/lib/types/portfolio-universe";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { UpdateStrategyForm } from "@/components/dashboard/strategy-update-form";
import { Metric } from "@/lib/types/metric";

type UniverseCardProps = {
  universe: PortfolioUniverse;
  portfolio: Portfolio;
  metrics: Metric[];
};

export default function UniverseCard({
  universe,
  portfolio,
  metrics,
}: UniverseCardProps) {
  const [editUniverseNameDialogOpen, setEditUniverseNameDialogOpen] =
    useState(false);
  const [editStrategySheetOpen, setEditStrategySheetOpen] = useState(false);
  const trendWeight = portfolio.strategy.metrics
    .filter((m) => m.indicator === "Trend")
    .reduce((sum, m) => sum + parseFloat(m.weight), 0);
  const momentumWeight = portfolio.strategy.metrics
    .filter((m) => m.indicator === "Momentum")
    .reduce((sum, m) => sum + parseFloat(m.weight), 0);
  const volumeWeight = portfolio.strategy.metrics
    .filter((m) => m.indicator === "Volume")
    .reduce((sum, m) => sum + parseFloat(m.weight), 0);
  const volatilityWeight = portfolio.strategy.metrics
    .filter((m) => m.indicator === "Volatility")
    .reduce((sum, m) => sum + parseFloat(m.weight), 0);

  return (
    <>
      <Card className="p-2 rounded-md">
        <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
          <div className="flex flex-row w-full justify-between">
            <div className="flex flex-row items-center gap-2">
              <h2 className="text-base md:text-lg font-semibold truncate">
                {universe.name}
              </h2>
              <Button
                variant="ghost"
                onClick={() => {
                  setEditUniverseNameDialogOpen(true);
                }}
                className="w-5 h-5 text-muted-foreground"
              >
                <SquarePen />
              </Button>
              <Badge
                variant="outline"
                className="text-xs flex items-center gap-1"
              >
                <Box size={12} /> {universe.universeSecurities.length} Stocks
              </Badge>
            </div>
            <div className="flex flex-row items-center gap-2">
              <h2 className="text-base md:text-lg font-semibold truncate">
                {portfolio.strategy.name}
              </h2>
              <Sheet
                open={editStrategySheetOpen}
                onOpenChange={setEditStrategySheetOpen}
              >
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    className={cn(
                      portfolio.strategy.name == "Random Strategy"
                        ? "w-5 h-5 text-muted-foreground animate-pulse border text-loss"
                        : "w-5 h-5 text-muted-foreground",
                    )}
                  >
                    <SquarePen />
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader className="pb-0">
                    <SheetTitle>Edit Strategy</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 py-0">
                    <UpdateStrategyForm
                      portfolio={portfolio}
                      metrics={metrics}
                      onSuccess={() => {
                        setEditStrategySheetOpen(false);
                      }}
                    />
                  </div>
                </SheetContent>
              </Sheet>
              <Badge
                variant="outline"
                className="flex items-center gap-2 text-xs"
              >
                <div className="flex flex-row items-center gap-1">
                  {trendWeight > 0 && (
                    <>
                      <span>{trendWeight}%</span>
                      <TrendingUp size={12} />
                    </>
                  )}
                </div>
                <div className="flex flex-row items-center gap-1">
                  {momentumWeight > 0 && (
                    <>
                      <span>{momentumWeight}%</span>
                      <Gauge size={12} />
                    </>
                  )}
                </div>
                <div className="flex flex-row items-center gap-1">
                  {volumeWeight > 0 && (
                    <>
                      <span>{volumeWeight}%</span>
                      <Droplet size={12} />
                    </>
                  )}
                </div>
                <div className="flex flex-row items-center gap-1">
                  {volatilityWeight > 0 && (
                    <>
                      <span>{volatilityWeight}%</span>
                      <TrendingUpDown size={12} />
                    </>
                  )}
                </div>
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
      <Dialog
        open={editUniverseNameDialogOpen}
        onOpenChange={setEditUniverseNameDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Edit Universe</DialogTitle>
          </DialogHeader>
          <UniverseEditForm
            portfolio={portfolio}
            onSuccess={() => setEditUniverseNameDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
