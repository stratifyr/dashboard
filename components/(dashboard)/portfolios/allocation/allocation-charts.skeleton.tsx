import { AllocationPieChartSkeleton } from "@/components/(dashboard)/portfolios/allocation/allocation-pie-chart.skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function AllocationChartsSkeleton() {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="flex h-full min-h-[340px] flex-col gap-2 sm:min-h-[380px] lg:min-h-[400px]">
        <Skeleton className="h-9 w-full shrink-0 rounded-md xl:hidden" />
        <div className="flex min-h-0 flex-1 flex-col gap-2 xl:flex-row">
          <AllocationPieChartSkeleton className="min-h-0 flex-1" />
          <div className="hidden min-h-0 flex-1 xl:flex">
            <AllocationPieChartSkeleton className="min-h-0 flex-1" />
          </div>
        </div>
      </div>
    </div>
  );
}
