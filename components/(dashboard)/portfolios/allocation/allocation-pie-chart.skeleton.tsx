import { cn } from "@/lib/utils";

import { Skeleton } from "@/components/ui/skeleton";

type AllocationPieChartSkeletonProps = {
  className?: string;
};

export function AllocationPieChartSkeleton({
  className,
}: AllocationPieChartSkeletonProps) {
  const legendWidths = [
    "w-24 lg:w-32 xl:w-36",
    "w-20 lg:w-28 xl:w-32",
    "w-28 lg:w-36 xl:w-40",
    "w-24 lg:w-32 xl:w-36",
    "w-16 lg:w-24 xl:w-28",
  ];

  return (
    <div
      className={cn(
        "flex h-full w-full min-h-0 flex-col gap-0 rounded-none border-0 py-4 shadow-none sm:py-6",
        className,
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col px-3 pb-0 sm:px-6">
        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center [container-type:size]">
          <div className="relative aspect-square size-[min(80cqw,80cqh)]">
            <Skeleton className="size-full rounded-full" />
            <div className="absolute inset-[30%] flex flex-col items-center justify-center gap-1 rounded-full bg-background p-2">
              <Skeleton className="h-4 w-3/5 max-w-20 rounded-sm" />
              <Skeleton className="h-3.5 w-2/5 max-w-16 rounded-sm" />
              <Skeleton className="h-3.5 w-1/3 max-w-12 rounded-sm" />
            </div>
          </div>
        </div>
      </div>
      <div className="px-3 sm:px-6">
        <div className="grid w-full grid-cols-2 gap-x-2 gap-y-1 text-xs sm:gap-x-4 sm:text-sm xl:gap-x-8">
          {Array.from({ length: 2 }).map((_, column) => (
            <div key={column} className="space-y-1 sm:space-y-1.5">
              {Array.from({ length: 5 }).map((_, row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-2 px-1"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Skeleton className="size-2.5 shrink-0 rounded-sm" />
                    <Skeleton
                      className={`h-3.5 max-w-full rounded-sm ${legendWidths[row]}`}
                    />
                  </div>
                  <Skeleton className="h-3.5 w-10 shrink-0 rounded-sm sm:w-12" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
