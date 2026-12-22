"use client";

import { useState } from "react";

import type { PortfolioHolding } from "@/lib/types/portfolio";
import { cn } from "@/lib/utils";

import HoldingsAllocation from "@/components/(dashboard)/portfolios/allocation/holdings-allocation";
import HoldingsIndustryAllocation from "@/components/(dashboard)/portfolios/allocation/holdings-industry-allocation";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type AllocationChartsProps = {
  securities: PortfolioHolding[];
};

type AllocationView = "industry" | "holdings";

export default function AllocationCharts({
  securities,
}: AllocationChartsProps) {
  const [view, setView] = useState<AllocationView>("industry");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="flex h-full min-h-[340px] flex-col gap-2 sm:min-h-[380px] lg:min-h-[400px]">
        <ToggleGroup
          type="single"
          variant="outline"
          value={view}
          aria-label="Allocation chart"
          onValueChange={(value) => {
            if (value) setView(value as AllocationView);
          }}
          className="w-full shrink-0 xl:hidden"
        >
          {ALLOCATION_VIEWS.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="flex-1"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="flex min-h-0 flex-1 flex-col gap-2 xl:flex-row">
          <div
            className={cn(
              "min-h-0 flex-1",
              view === "industry" ? "flex" : "hidden xl:flex",
            )}
          >
            <HoldingsIndustryAllocation
              className="h-full w-full"
              securities={securities}
            />
          </div>
          <div
            className={cn(
              "min-h-0 flex-1",
              view === "holdings" ? "flex" : "hidden xl:flex",
            )}
          >
            <HoldingsAllocation
              className="h-full w-full"
              securities={securities}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const ALLOCATION_VIEWS: { value: AllocationView; label: string }[] = [
  { value: "industry", label: "Industry" },
  { value: "holdings", label: "Holdings" },
];
