import { AllocationPieChartSkeleton } from "@/components/(dashboard)/portfolios/allocation/allocation-pie-chart.skeleton";

export function AllocationChartsSkeleton() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 md:flex-row">
      <AllocationPieChartSkeleton />
      <AllocationPieChartSkeleton />
    </div>
  );
}
