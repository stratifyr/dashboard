"use client";

import { Box, Calendar } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Strategy } from "@/lib/types/strategy";

export default function StrategyCard({ strategy }: { strategy: Strategy }) {
  return (
    <>
      <Card className="py-2 px-1 rounded-md border-0 shadow-none">
        <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold truncate">
              {strategy.name}
            </h2>
            <Badge
              variant="outline"
              className="flex items-center gap-2 text-xs"
            >
              <div className="flex flex-row items-center gap-1">
                <Box size={12} />
                <span>{strategy.noOfHoldings}</span>
              </div>
              <div className="flex flex-row items-center gap-1">
                <Calendar size={12} />
                <span>T+{strategy.rebalanceInterval}</span>
              </div>
            </Badge>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
