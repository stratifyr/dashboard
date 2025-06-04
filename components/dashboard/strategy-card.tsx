"use client"

import { Card, CardContent } from "@/components/ui/card";
import {Portfolio} from "@/lib/types/portfolio";
import {
  Box, Droplet, Gauge,
  SquarePen, TrendingUp, TrendingUpDown,
} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import * as React from "react";
import {Button} from "@/components/ui/button";
import {useState} from "react";
import {Dialog, DialogContent, DialogTitle} from "@/components/ui/dialog";
import {DialogHeader} from "next/dist/client/components/react-dev-overlay/ui/components/dialog";
import {EditPortfolioUniverseForm} from "@/components/dashboard/edit-universe-form";

export default function StrategyCard({ portfolio }: { portfolio: Portfolio }) {
  const trendWeight = portfolio.strategy.metrics.filter(m => m.indicator === "Trend")
    .reduce((sum, m) => sum + parseFloat(m.weight), 0);
  const momentumWeight = portfolio.strategy.metrics.filter(m => m.indicator === "Momentum")
    .reduce((sum, m) => sum + parseFloat(m.weight), 0);
  const volumeWeight = portfolio.strategy.metrics.filter(m => m.indicator === "Volume")
    .reduce((sum, m) => sum + parseFloat(m.weight), 0);
  const volatilityWeight = portfolio.strategy.metrics.filter(m => m.indicator === "Volatility")
    .reduce((sum, m) => sum + parseFloat(m.weight), 0);

  return (
    <>
      <Card className="p-2 rounded-md">
        <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold truncate">{portfolio.strategy.name}</h2>
            <Badge variant="outline" className="flex items-center gap-2 text-xs">
              <div className="flex flex-row items-center gap-1">
                {trendWeight > 0 && <><span>{trendWeight}%</span><TrendingUp size={12} /></>}
              </div>
              <div className="flex flex-row items-center gap-1">
                {momentumWeight > 0 && <><span>{momentumWeight}%</span><Gauge size={12} /></>}
              </div>
              <div className="flex flex-row items-center gap-1">
                {volumeWeight > 0 && <><span>{volumeWeight}%</span><Droplet size={12} /></>}
              </div>
              <div className="flex flex-row items-center gap-1">
                {volatilityWeight > 0 && <><span>{volatilityWeight}%</span><TrendingUpDown size={12} /></>}
              </div>
            </Badge>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
