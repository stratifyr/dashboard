import type { PortfolioHolding } from "@/lib/types/portfolio";

import HoldingsAllocation from "@/components/(dashboard)/portfolios/allocation/holdings-allocation";
import HoldingsIndustryAllocation from "@/components/(dashboard)/portfolios/allocation/holdings-industry-allocation";

type AllocationChartsProps = {
  securities: PortfolioHolding[];
};

export default function AllocationCharts({
  securities,
}: AllocationChartsProps) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 md:flex-row">
      <HoldingsIndustryAllocation
        className="w-full md:w-1/2"
        securities={securities}
      />
      <HoldingsAllocation className="w-full md:w-1/2" securities={securities} />
    </div>
  );
}
