"use client";

import { useState } from "react";

import {
  Box,
  Calendar,
  Droplet,
  EllipsisVertical,
  Gauge,
  TrendingUp,
  TrendingUpDown,
} from "lucide-react";

import { Metric } from "@/lib/types/metric";
import { Portfolio } from "@/lib/types/portfolio";
import { Strategy } from "@/lib/types/strategy";

import { PortfolioDeleteForm } from "@/components/(dashboard)/portfolios/portfolio-delete-form";
import { UpdateStrategyForm } from "@/components/(dashboard)/portfolios/strategy/strategy-update-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";

const INDICATORS = [
  { indicator: "Trend", icon: TrendingUp },
  { indicator: "Momentum", icon: Gauge },
  { indicator: "Volume", icon: Droplet },
  { indicator: "Volatility", icon: TrendingUpDown },
] as const;

type StrategyCardProps = {
  portfolio: Portfolio;
  strategy: Strategy;
  metrics: Metric[];
};

export default function StrategyCard({
  portfolio,
  strategy,
  metrics,
}: StrategyCardProps) {
  const [editStrategyDialogOpen, setEditStrategyDialogOpen] = useState(false);
  const [deletePortfolioDialogOpen, setDeletePortfolioDialogOpen] =
    useState(false);

  return (
    <>
      <div className="relative">
        <Card className="rounded-none border-0 border-b px-2 pt-0 pb-2 shadow-none">
          <CardContent className="p-0 flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base md:text-lg font-semibold truncate">
                  {strategy.name}
                </h2>
                <Badge
                  variant="outline"
                  className="text-xs flex items-center gap-1"
                >
                  <Box size={12} /> {strategy.noOfHoldings} Stocks
                </Badge>
                <Badge
                  variant="outline"
                  className="text-xs flex items-center gap-1"
                >
                  <Calendar size={12} /> T+
                  {strategy.rebalanceInterval}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex flex-row gap-5">
                <Label className="whitespace-nowrap overflow-hidden text-ellipsis">
                  {portfolio.name} | {portfolio.universe.name}
                </Label>
              </div>
            </div>
            <IndicatorWeights strategy={strategy} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="p-0 w-6 h-6 flex items-center justify-center text-xs absolute top-2 right-2"
                >
                  <EllipsisVertical size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  variant="default"
                  onClick={() => setEditStrategyDialogOpen(true)}
                >
                  Edit Strategy
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeletePortfolioDialogOpen(true)}
                >
                  Delete Portfolio
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardContent>
        </Card>
      </div>

      <ScoreFormula strategy={strategy} />
      <Dialog
        open={editStrategyDialogOpen}
        onOpenChange={setEditStrategyDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Strategy</DialogTitle>
          </DialogHeader>
          <UpdateStrategyForm
            strategy={strategy}
            metrics={metrics}
            onSuccess={() => setEditStrategyDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={deletePortfolioDialogOpen}
        onOpenChange={setDeletePortfolioDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
          </DialogHeader>
          <PortfolioDeleteForm
            portfolio={portfolio}
            onSuccess={() => setDeletePortfolioDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function IndicatorWeights({ strategy }: { strategy: Strategy }) {
  const weights = INDICATORS.map(({ indicator, icon }) => ({
    indicator,
    icon,
    weight: strategy.strategyMetrics
      .filter((m) => m.indicator === indicator)
      .reduce((sum, m) => sum + m.weight, 0),
  })).filter(({ weight }) => weight > 0);

  if (weights.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-row flex-wrap gap-4 md:gap-6 lg:ml-auto pr-10 pt-2">
      {weights.map(({ indicator, icon: Icon, weight }) => (
        <div
          key={indicator}
          className="flex flex-col items-center min-w-[60px]"
        >
          <span className="text-sm md:text-base font-semibold">
            {Number(weight.toFixed(2))}%
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Icon size={12} />
            {indicator}
          </span>
        </div>
      ))}
    </div>
  );
}

function ScoreFormula({ strategy }: { strategy: Strategy }) {
  const metrics = strategy.strategyMetrics;

  if (!metrics.length) return null;

  const indicatorIcons = {
    Trend: TrendingUp,
    Momentum: Gauge,
    Volume: Droplet,
    Volatility: TrendingUpDown,
  };

  return (
    <div className="p-8">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <span className="text-2xl">∑</span>
          <span className="italic">
            W<sub>i</sub>
          </span>
          <span>x</span>
          <span className="italic">
            M<sub>i</sub>
            <sup>R</sup>
          </span>
        </div>

        <span className="text-lg text-muted-foreground">=</span>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3">
          {metrics.map((metric, index) => {
            const [name, subscript] = metric.name.split("_");
            const Icon = indicatorIcons[metric.indicator];

            return (
              <div key={metric.id} className="flex items-center gap-3">
                {index > 0 && (
                  <span className="text-lg text-muted-foreground/60">+</span>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                    <span className="text-sm font-semibold tabular-nums">
                      {(metric.weight / 100).toFixed(2)}
                    </span>

                    <span className="text-xs text-muted-foreground">×</span>

                    <span className="text-sm font-medium">
                      {name}
                      {subscript && <sub>{subscript}</sub>}
                      <sup>R</sup>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Icon className="size-3" />
                    <span>{metric.indicator}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
