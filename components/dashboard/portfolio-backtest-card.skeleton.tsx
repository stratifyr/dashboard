import { Skeleton } from "@/components/ui/skeleton";

export function PortfolioBackTestCardSkeleton() {
  return (
    <div className="relative shrink-0">
      <div className="border-b px-2 pb-2">
        <div className="flex flex-row items-center gap-3">
          <div className="flex min-w-0 shrink-0 flex-col justify-center gap-2">
            <Skeleton className="h-6 w-40 md:h-7 md:w-48" />
            <Skeleton className="h-3.5 w-60 max-w-full" />
          </div>
          <div className="hidden flex-1 flex-row items-center justify-evenly gap-2 pt-2 sm:flex">
            <div className="flex flex-1 flex-col items-center gap-1">
              <Skeleton className="h-3.5 w-24 max-w-full" />
              <Skeleton className="h-4 w-24 max-w-full" />
            </div>
            <div className="hidden flex-1 flex-col items-center gap-1 lg:flex">
              <Skeleton className="h-3.5 w-24 max-w-full" />
              <Skeleton className="h-4 w-24 max-w-full" />
            </div>
            <div className="hidden flex-1 flex-col items-center gap-1 lg:flex">
              <Skeleton className="h-3.5 w-24 max-w-full" />
              <Skeleton className="h-4 w-24 max-w-full" />
            </div>
            <div className="flex flex-1 flex-col items-center gap-1">
              <Skeleton className="h-3.5 w-24 max-w-full" />
              <Skeleton className="h-4 w-24 max-w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
