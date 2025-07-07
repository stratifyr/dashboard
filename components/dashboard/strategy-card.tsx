"use client";

import { Droplet, Gauge, TrendingUp, TrendingUpDown } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Portfolio } from "@/lib/types/portfolio";

export default function StrategyCard({ portfolio }: { portfolio: Portfolio }) {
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
          <div className="flex items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold truncate">
              {portfolio.strategy.name}
            </h2>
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
        </CardContent>
      </Card>
    </>
  );
}
