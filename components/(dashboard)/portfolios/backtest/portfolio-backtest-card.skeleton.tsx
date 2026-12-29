import { Skeleton } from "@/components/ui/skeleton";

export function PortfolioBackTestCardSkeleton() {
  return (
    <div className="relative shrink-0">
      <div className="border-b px-2 pb-2">
        <div className="flex min-w-0 flex-col items-stretch gap-3 xl:flex-row xl:items-center">
          <div className="flex w-full min-w-0 flex-col gap-1.5 xl:w-auto xl:max-w-[320px] xl:shrink-0">
            <div className="flex min-w-0 flex-wrap items-center gap-2 pr-8">
              <Skeleton className="h-6 w-40 max-w-full md:h-7 md:w-48" />
            </div>
            <Skeleton className="h-3.5 w-52 max-w-full" />
          </div>
          <div className="grid w-full min-w-0 grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4 lg:gap-x-2 xl:flex xl:flex-1 xl:items-center xl:justify-evenly xl:gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-center"
              >
                <Skeleton className="h-3.5 w-24 max-w-full sm:h-4" />
                <Skeleton className="h-4 w-20 max-w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
