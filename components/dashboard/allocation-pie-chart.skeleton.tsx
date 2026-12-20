import { Skeleton } from "@/components/ui/skeleton";

export function AllocationPieChartSkeleton() {
  const legendWidths = [
    "w-24 md:w-36",
    "w-20 md:w-32",
    "w-28 md:w-40",
    "w-24 md:w-36",
    "w-16 md:w-24",
  ];

  return (
    <div className="flex h-full w-full flex-col gap-0 rounded-none border-0 py-6 shadow-none md:w-1/2">
      <div className="flex flex-1 justify-center px-6 pb-0">
        <div className="relative mx-auto flex aspect-square w-full max-h-[60vh] items-center justify-center">
          <div className="relative size-[80%]">
            <Skeleton className="size-full rounded-full" />
            <div className="absolute inset-[30%] flex flex-col items-center justify-center gap-1 rounded-full bg-background p-2">
              <Skeleton className="h-4 w-3/5 max-w-20 rounded-sm" />
              <Skeleton className="h-3.5 w-2/5 max-w-16 rounded-sm" />
              <Skeleton className="h-3.5 w-1/3 max-w-12 rounded-sm" />
            </div>
          </div>
        </div>
      </div>
      <div className="px-6">
        <div className="grid w-full grid-cols-2 gap-1 text-xs md:gap-8 md:text-sm">
          {Array.from({ length: 2 }).map((_, column) => (
            <div key={column} className="space-y-2">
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
                  <Skeleton className="h-3.5 w-10 shrink-0 rounded-sm md:w-12" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
