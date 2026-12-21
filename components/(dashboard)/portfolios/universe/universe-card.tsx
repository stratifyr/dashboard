"use client";

import { useState } from "react";

import { Box, EllipsisVertical } from "lucide-react";

import { Metric } from "@/lib/types/metric";
import { Portfolio } from "@/lib/types/portfolio";
import { Strategy } from "@/lib/types/strategy";
import { Universe } from "@/lib/types/universe";

import { PortfolioDeleteForm } from "@/components/(dashboard)/portfolios/portfolio-delete-form";
import { UpdateStrategyForm } from "@/components/(dashboard)/portfolios/strategy/strategy-update-form";
import { UniverseEditForm } from "@/components/(dashboard)/portfolios/universe/universe-edit-form";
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

type UniverseCardProps = {
  portfolio: Portfolio;
  universe: Universe;
  strategy: Strategy;
  metrics: Metric[];
};

export default function UniverseCard({
  portfolio,
  universe,
  strategy,
  metrics,
}: UniverseCardProps) {
  const [editUniverseNameDialogOpen, setEditUniverseNameDialogOpen] =
    useState(false);
  const [editStrategyDialogOpen, setEditStrategyDialogOpen] = useState(false);
  const [deletePortfolioDialogOpen, setDeletePortfolioDialogOpen] =
    useState(false);

  return (
    <>
      <div className="relative">
        <Card className="rounded-none border-0 border-b px-2 pt-0 pb-2 shadow-none">
          <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
            <div className="flex flex-col gap-2">
              <div className="flex flex-row items-center gap-2">
                <h2 className="text-base md:text-lg font-semibold truncate">
                  {universe.name}
                </h2>
                <Badge
                  variant="outline"
                  className="text-xs flex items-center gap-1"
                >
                  <Box size={12} /> {universe.universeSecurities.length} Stocks
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex flex-row gap-5">
                <Label className="whitespace-nowrap overflow-hidden text-ellipsis">
                  {portfolio.name} | {strategy.name}
                </Label>
              </div>
            </div>
            <IndustryWeights universe={universe} />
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
                  onClick={() => setEditUniverseNameDialogOpen(true)}
                >
                  Edit Universe
                </DropdownMenuItem>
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
      <Dialog
        open={editUniverseNameDialogOpen}
        onOpenChange={setEditUniverseNameDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Edit Universe</DialogTitle>
          </DialogHeader>
          <UniverseEditForm
            universe={universe}
            onSuccess={() => setEditUniverseNameDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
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

function IndustryWeights({ universe }: { universe: Universe }) {
  const securities = universe.universeSecurities;
  const total = securities.length;

  if (!total) return null;

  const weights = Object.entries(
    securities.reduce<Record<string, number>>((acc, security) => {
      const industry = security.industry || "Others";
      acc[industry] = (acc[industry] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .map(([industry, count]) => ({ industry, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="flex max-h-[52px] max-w-[750px] flex-wrap content-start items-center justify-end gap-1 overflow-hidden lg:ml-auto pr-10">
      {weights.map(({ industry, count }) => (
        <Badge
          key={industry}
          variant="outline"
          className="h-6 max-w-[200px] gap-1 whitespace-nowrap font-normal text-xs"
          title={`${industry}: ${count} stocks`}
        >
          <span className="shrink-0 font-semibold tabular-nums">{count}</span>
          <span className="truncate text-muted-foreground">{industry}</span>
        </Badge>
      ))}
    </div>
  );
}
